-- Visitors can format a message and add one picture. Links are gone from messages and replies, also for the owner.
alter table private.messages add column body_blocks jsonb, add column replied_at timestamptz;
alter table private.images add column is_guest boolean not null default false;

create or replace function private.clean_blocks(blocks jsonb) returns jsonb
language plpgsql immutable set search_path = ''
as $$
declare
	block jsonb;
	item jsonb;
	run jsonb;
	kind text;
	words text;
	items jsonb;
	runs jsonb;
	cleaned jsonb := '[]';
begin
	if jsonb_typeof(blocks) is distinct from 'array' or octet_length(blocks::text) > 40000 then
		raise exception 'Invalid text' using errcode = '22023';
	end if;
	for block in select value from jsonb_array_elements(blocks) loop
		kind := block ->> 'kind';
		if kind is null or kind not in ('paragraph', 'bullets', 'numbers') or jsonb_typeof(block -> 'items') is distinct from 'array' then
			raise exception 'Invalid block' using errcode = '22023';
		end if;
		items := '[]';
		for item in select value from jsonb_array_elements(block -> 'items') loop
			if jsonb_typeof(item) <> 'array' then
				raise exception 'Invalid item' using errcode = '22023';
			end if;
			runs := '[]';
			for run in select value from jsonb_array_elements(item) loop
				if jsonb_typeof(run -> 'text') is distinct from 'string' then
					raise exception 'Invalid words' using errcode = '22023';
				end if;
				words := private.clean_run(run ->> 'text');
				continue when words = '';
				runs := runs || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object(
					'text', words,
					'bold', case when run -> 'bold' = 'true' then true end,
					'italic', case when run -> 'italic' = 'true' then true end
				)));
			end loop;
			if runs <> '[]' then
				items := items || jsonb_build_array(runs);
			end if;
		end loop;
		if kind = 'paragraph' and jsonb_array_length(items) > 1 then
			raise exception 'Invalid paragraph' using errcode = '22023';
		end if;
		if items <> '[]' then
			cleaned := cleaned || jsonb_build_array(jsonb_build_object('kind', kind, 'items', items));
		end if;
	end loop;
	return cleaned;
end
$$;
update private.messages set reply_blocks = private.clean_blocks(reply_blocks) where reply_blocks is not null;

create or replace function private.images_of(message uuid) returns json
language sql stable set search_path = ''
as $$
	select coalesce(json_agg(json_build_object('id', id, 'signature', signature, 'width', width, 'height', height) order by place), '[]')
	from private.images where message_id = message and not is_guest
$$;

create function private.guest_image_of(message uuid) returns json
language sql stable set search_path = ''
as $$
	select json_build_object('id', id, 'signature', signature, 'width', width, 'height', height)
	from private.images where message_id = message and is_guest limit 1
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
			'bodyBlocks', body_blocks, 'bodyImage', private.guest_image_of(id), 'replyBlocks', reply_blocks, 'replyImages', private.images_of(id)
		) order by sent_at desc, id), '[]')
		from (select * from private.messages order by sent_at desc, id limit 500) latest
	);
end
$$;

create or replace function private.shown_messages() returns json
language sql stable security definer set search_path = ''
as $$
	select coalesce(json_agg(json_build_object(
		'id', id, 'sentAt', sent_at, 'kind', kind, 'body', body, 'alias', alias, 'reply', reply, 'hearts', hearts,
		'bodyBlocks', body_blocks, 'bodyImage', private.guest_image_of(id), 'replyBlocks', reply_blocks, 'replyImages', private.images_of(id)
	) order by shown_at desc), '[]')
	from (select * from private.messages where shown_at is not null order by shown_at desc limit 60) latest
$$;

-- The time of a reply is that of the first one. A reply from before this column has none, and none is made up for it.
create or replace function private.save_reply(message uuid, blocks jsonb, pictures jsonb, shown boolean) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
	max_pictures constant int := 3;
	cleaned jsonb;
	words text;
	picture jsonb;
	had_pictures boolean;
	next_place int := 0;
begin
	perform private.check_owner();
	if jsonb_typeof(pictures) is distinct from 'array' or jsonb_array_length(pictures) > max_pictures then
		raise exception 'Invalid pictures' using errcode = '22023';
	end if;
	cleaned := private.clean_blocks(blocks);
	words := private.text_of(cleaned);
	had_pictures := exists (select from private.images where message_id = message and not is_guest);
	update private.messages
	set reply = words, reply_blocks = case when words is not null then cleaned end,
		replied_at = case when words is null and pictures = '[]' then null when reply is not null or had_pictures then replied_at else date_trunc('minute', now()) end,
		shown_at = case when shown then coalesce(shown_at, now()) end, is_read = true
	where id = message;
	if not found then
		return false;
	end if;

	update private.images set message_id = null, place = null where message_id = message and not is_guest;
	for picture in select value from jsonb_array_elements(pictures) loop
		update private.images set message_id = message, place = next_place
		where id = (picture ->> 'id')::uuid and signature is not null and message_id is null and not is_guest;
		if not found then
			raise exception 'Unknown picture' using errcode = '22023';
		end if;
		next_place := next_place + 1;
	end loop;
	return true;
end
$$;

-- A visitor gets three pictures a day. Together they can take 20 of the 30 a day and 400 of the 500, so the owner always has some left.
create function private.request_guest_image() returns json
language plpgsql security definer set search_path = ''
as $$
declare
	max_images constant int := 400;
	max_a_day constant int := 20;
	max_each constant int := 3;
	visitor constant text := private.visitor_today();
	ticket uuid;
begin
	if visitor is null then
		return json_build_object('error', 'limit');
	end if;
	perform pg_advisory_xact_lock(hashtext('private.images'));
	if (select count(*) from private.images) >= max_images then
		return json_build_object('error', 'full');
	end if;
	if (select count(*) from private.images where is_guest and requested_at > now() - interval '1 day') >= max_a_day
		or (select count(*) from private.images where requested_at > now() - interval '1 day') >= 30 then
		return json_build_object('error', 'limit');
	end if;
	for slot in 1..max_each loop
		if private.first_today(visitor, 'image:' || slot) then
			insert into private.images (is_guest) values (true) returning id into ticket;
			return json_build_object('id', ticket);
		end if;
	end loop;
	return json_build_object('error', 'limit');
end
$$;

-- Says who asked for the ticket. The server function hands the address of a picture to the owner only, or strangers could use the site to host pictures.
drop function public.redeem_image(uuid);
drop function private.redeem_image(uuid);
create function private.redeem_image(ticket uuid) returns text
language plpgsql security definer set search_path = ''
as $$
declare
	uploader text;
begin
	update private.images set redeemed_at = now()
	where id = ticket and redeemed_at is null and requested_at > now() - interval '10 minutes'
	returning case when is_guest then 'guest' else 'owner' end into uploader;
	return uploader;
end
$$;

-- Called by the server function once the picture is stored. It counts once for each ticket.
create function private.store_image(ticket uuid, signature text, width int, height int) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	update private.images stored set signature = store_image.signature, width = store_image.width, height = store_image.height
	where stored.id = ticket and stored.signature is null and stored.redeemed_at > now() - interval '10 minutes';
	return found;
end
$$;

create function private.send_message(kind text, blocks jsonb, picture uuid, trap text) returns json
language plpgsql security definer set search_path = ''
as $$
declare
	daily_limit constant int := 5;
	-- Keeps a flood from many addresses inside the free plan.
	site_limit constant int := 200;
	picked constant smallint := floor(random() * 400);
	cleaned jsonb;
	content text;
	visitor text;
	sent uuid;
begin
	if coalesce(trap, '') <> '' then
		return json_build_object('alias', picked);
	end if;
	if kind is null or kind not in ('hello', 'message', 'idea', 'critique', 'advice') then
		return json_build_object('error', 'failed');
	end if;
	if octet_length(blocks::text) > 24000 then
		return json_build_object('error', 'long');
	end if;
	cleaned := private.clean_blocks(blocks);
	content := private.text_of(cleaned);
	if content is null or char_length(content) < 2 then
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
			return json_build_object('alias', picked);
		end if;
	end loop;
	return json_build_object('error', 'limit');
end
$$;

-- Pictures without a message rest for a day, one of them may belong to a text that is still being written.
-- A picture of a visitor goes after 30 days, unless the message is shown or saved.
create function private.expired_images() returns setof uuid
language sql stable set search_path = ''
as $$
	select image.id from private.images image left join private.messages message on message.id = image.message_id
	where (message.id is null and image.requested_at < now() - interval '1 day')
		or (image.is_guest and image.requested_at < now() - interval '30 days' and message.shown_at is null and message.saved_at is null)
$$;

create or replace function private.unused_images() returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	return (select coalesce(json_agg(id), '[]') from (select expired as id from private.expired_images() expired limit 100) unused);
end
$$;

create or replace function private.forget_images(forgotten uuid[]) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	delete from private.images where id = any (forgotten) and id in (select private.expired_images());
	return found;
end
$$;

create function public.request_guest_image() returns json
language sql volatile security invoker set search_path = ''
as $$ select private.request_guest_image() $$;

create function public.redeem_image(ticket uuid) returns text
language sql volatile security invoker set search_path = ''
as $$ select private.redeem_image(ticket) $$;

create function public.store_image(ticket uuid, signature text, width int, height int) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.store_image(ticket, signature, width, height) $$;

create function public.send_message(kind text, blocks jsonb, picture uuid, trap text) returns json
language sql volatile security invoker set search_path = ''
as $$ select private.send_message(kind, blocks, picture, trap) $$;

-- The inbox saves through save_reply since the last release. The old send_message stays until the new form is online.
drop function public.answer_message(uuid, text, boolean);
drop function private.answer_message(uuid, text, boolean);

revoke all on function private.guest_image_of(uuid), private.request_guest_image(), private.redeem_image(uuid), private.store_image(uuid, text, int, int), private.send_message(text, jsonb, uuid, text), private.expired_images() from public, anon, authenticated;
revoke all on function public.request_guest_image(), public.redeem_image(uuid), public.store_image(uuid, text, int, int), public.send_message(text, jsonb, uuid, text) from public, anon, authenticated;
grant execute on function private.request_guest_image(), private.redeem_image(uuid), private.store_image(uuid, text, int, int), private.send_message(text, jsonb, uuid, text) to anon;
grant execute on function public.request_guest_image(), public.redeem_image(uuid), public.store_image(uuid, text, int, int), public.send_message(text, jsonb, uuid, text) to anon;

notify pgrst, 'reload schema';
