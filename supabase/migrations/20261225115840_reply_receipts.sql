-- Lets a sender read the reply to their message, without an account. Sending gives the browser a receipt, and only its hash is stored.
-- The receipt opens one message for 90 days after the reply. Messages from before this have none.
create table private.reply_receipts (
	message_id uuid primary key references private.messages on delete cascade,
	code text not null unique,
	-- Where the browser wants to hear about the reply, until it did. Only push services, so nobody can make the site call an address of their choice.
	endpoint text check (char_length(endpoint) <= 1000 and endpoint ~ '^https://(fcm\.googleapis\.com|jmt17\.google\.com|web\.push\.apple\.com|([a-z0-9-]+\.)+(push\.services\.mozilla\.com|notify\.windows\.com))/[!-~]+$')
);
alter table private.reply_receipts enable row level security;
revoke all on private.reply_receipts from public, anon, authenticated;

-- The address of a sender. Without one a ticket is for the devices of the owner.
alter table private.push_tickets add column endpoint text;

create function private.receipt_code(receipt uuid) returns text
language sql immutable set search_path = ''
as $$ select encode(sha256(convert_to(receipt::text, 'UTF8')), 'hex') $$;

create function private.is_reply_open(replied_at timestamptz) returns boolean
language sql stable set search_path = ''
as $$ select replied_at is null or replied_at > now() - interval '90 days' $$;

-- Sent after the commit, so nobody waits for it.
create function private.call_site(device text) returns void
language plpgsql set search_path = ''
as $$
declare
	ticket uuid;
begin
	delete from private.push_tickets where made_at < now() - interval '10 minutes';
	insert into private.push_tickets (endpoint) values (device) returning id into ticket;
	perform net.http_post(url := 'https://hafidzrdwn.dev/api/push', body := jsonb_build_object('ticket', ticket), timeout_milliseconds := 20000);
end
$$;

create or replace function private.announce_message() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
	if exists (select from private.push_devices) then
		perform private.call_site(null);
	end if;
	return null;
exception when others then
	-- A message counts more than its notification.
	return null;
end
$$;

-- The address of the sender is forgotten with the reply, whether the notification arrives or not.
create function private.announce_reply() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
	device text;
begin
	delete from private.reply_receipts using private.messages where messages.id = message_id and not private.is_reply_open(messages.replied_at);
	select endpoint into device from private.reply_receipts where message_id = new.id for update;
	if device is not null then
		update private.reply_receipts set endpoint = null where message_id = new.id;
		begin
			perform private.call_site(device);
		exception when others then
			null;
		end;
	end if;
	return null;
end
$$;
create trigger announce_reply after update of replied_at on private.messages
for each row when (old.replied_at is null and new.replied_at is not null) execute function private.announce_reply();

create or replace function private.redeem_push(ticket uuid) returns text[]
language plpgsql security definer set search_path = ''
as $$
declare
	device text;
begin
	delete from private.push_tickets where id = ticket and made_at > now() - interval '10 minutes' returning endpoint into device;
	if not found then
		return null;
	end if;
	return case when device is null then (select coalesce(array_agg(endpoint), '{}') from private.push_devices) else array[device] end;
end
$$;

create or replace function private.send_message(kind text, blocks jsonb, picture uuid, trap text) returns json
language plpgsql security definer set search_path = ''
as $$
declare
	daily_limit constant int := 5;
	-- Keeps a flood from many addresses inside the free plan.
	site_limit constant int := 200;
	picked constant smallint := floor(random() * 400);
	receipt constant uuid := gen_random_uuid();
	cleaned jsonb;
	content text;
	visitor text;
	sent uuid;
begin
	if coalesce(trap, '') <> '' then
		return json_build_object('alias', picked, 'receipt', receipt);
	end if;
	if kind is null or kind not in ('hello', 'message', 'idea', 'critique', 'advice') then
		return json_build_object('error', 'failed');
	end if;
	if octet_length(blocks::text) > 24000 then
		return json_build_object('error', 'long');
	end if;
	cleaned := private.clean_blocks(blocks);
	content := coalesce(private.text_of(cleaned), '');
	if char_length(content) < 2 and picture is null then
		return json_build_object('error', 'length');
	end if;
	if char_length(content) > 500 then
		return json_build_object('error', 'long');
	end if;
	if private.has_link(content) then
		return json_build_object('error', 'link');
	end if;
	if picture is not null then
		perform from private.images where id = picture and is_guest and signature is not null and message_id is null for update;
		if not found then
			return json_build_object('error', 'failed');
		end if;
	end if;

	visitor := private.visitor_today();
	if visitor is null then
		return json_build_object('error', 'failed');
	end if;
	if (select count(*) from private.messages where sent_at >= now() - interval '1 day') >= site_limit then
		return json_build_object('error', 'full');
	end if;
	for slot in 1..daily_limit loop
		if private.first_today(visitor, 'message:' || slot) then
			insert into private.messages (kind, body, body_blocks, alias) values (kind, content, cleaned, picked) returning id into sent;
			update private.images set message_id = sent, place = 0 where id = picture;
			insert into private.reply_receipts (message_id, code) values (sent, private.receipt_code(receipt));
			return json_build_object('alias', picked, 'receipt', receipt);
		end if;
	end loop;
	return json_build_object('error', 'limit');
end
$$;

-- What a sender sees of their own messages. A picture they sent is only mentioned, because a visitor never gets the address of one.
create function private.my_replies(receipts uuid[]) returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
	if cardinality(receipts) > 20 then
		return '[]';
	end if;
	return (
		select coalesce(json_agg(json_build_object(
			'receipt', given.receipt, 'sentAt', sent_at, 'kind', kind, 'body', body, 'alias', alias, 'repliedAt', replied_at, 'awaited', endpoint is not null,
			'bodyBlocks', body_blocks, 'reply', reply, 'replyBlocks', reply_blocks, 'replyImages', private.images_of(message.id),
			'replyResource', private.reply_resource(reply_resource_id, false)
		) order by replied_at desc nulls last, sent_at desc), '[]')
		from (select distinct unnest(receipts) as receipt) given
		join private.reply_receipts kept on kept.code = private.receipt_code(given.receipt)
		join private.messages message on message.id = kept.message_id
		where private.is_reply_open(replied_at)
	);
end
$$;

-- Without a device the sender no longer waits. False when the reply is already there, or when the receipt opens nothing.
create function private.await_reply(receipt uuid, device text) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	update private.reply_receipts set endpoint = device
	from private.messages where messages.id = message_id and code = private.receipt_code(receipt) and replied_at is null;
	return found;
end
$$;

create or replace function private.inbox_messages() returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	return (
		select coalesce(json_agg(json_build_object(
			'id', id, 'sentAt', sent_at, 'kind', kind, 'body', body, 'alias', alias, 'read', is_read, 'reply', reply, 'shown', shown_at is not null, 'hearts', hearts,
			'saved', saved_at is not null, 'shared', shared_at is not null, 'repliedAt', replied_at,
			'bodyBlocks', body_blocks, 'bodyImage', private.guest_image_of(id), 'replyBlocks', reply_blocks, 'replyImages', private.images_of(id),
			'replyResource', private.reply_resource(reply_resource_id, true),
			'awaited', replied_at is null and exists (select from private.reply_receipts where message_id = latest.id and endpoint is not null)
		) order by sent_at desc, id), '[]')
		from (select * from private.messages order by sent_at desc, id limit 500) latest
	);
end
$$;

create function public.my_replies(receipts uuid[]) returns json
language sql volatile security invoker set search_path = ''
as $$ select private.my_replies(receipts) $$;

create function public.await_reply(receipt uuid, device text) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.await_reply(receipt, device) $$;

revoke all on function
	private.receipt_code(uuid), private.is_reply_open(timestamptz), private.call_site(text), private.announce_reply(),
	private.my_replies(uuid[]), private.await_reply(uuid, text), public.my_replies(uuid[]), public.await_reply(uuid, text)
from public, anon, authenticated;
grant execute on function private.my_replies(uuid[]), private.await_reply(uuid, text), public.my_replies(uuid[]), public.await_reply(uuid, text) to anon;

notify pgrst, 'reload schema';
