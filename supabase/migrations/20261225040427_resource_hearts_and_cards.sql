-- Hearts and reads of a resource, and a resource as a card in a reply.
alter table private.resources
	add column hearts int not null default 0,
	add column reads int not null default 0;

-- A receipt belongs to a message or to a resource.
alter table private.hearts
	alter column message_id drop not null,
	add column resource_id uuid references private.resources on delete cascade,
	add constraint hearts_one_owner check (num_nonnulls(message_id, resource_id) = 1);
create index hearts_resource_id on private.hearts (resource_id) where resource_id is not null;

alter table private.messages add column reply_resource_id uuid references private.resources on delete set null;
create index messages_reply_resource_id on private.messages (reply_resource_id) where reply_resource_id is not null;

-- Answers the hearts, or null for a resource nobody may read. A person counts once a day.
create function private.read_resource(slug text, counts boolean) returns int
language plpgsql security definer set search_path = ''
as $$
declare
	found_id uuid;
	total int;
	visitor text;
begin
	select id, hearts into found_id, total from private.resources stored where stored.slug = read_resource.slug and status <> 'draft';
	if found_id is null or counts is not true then
		return total;
	end if;
	visitor := private.visitor_today();
	if visitor is not null and private.first_today(visitor, 'read:' || found_id) then
		update private.resources set reads = reads + 1 where id = found_id;
	end if;
	return total;
end
$$;

-- As for a message: one heart per person per day, and a receipt that can take it back.
create function private.give_resource_heart(slug text) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
	found_id uuid;
	visitor text;
	given uuid;
begin
	select id into found_id from private.resources stored where stored.slug = give_resource_heart.slug and status <> 'draft';
	if found_id is null then
		return null;
	end if;
	visitor := private.visitor_today();
	if visitor is null or not private.first_today(visitor, 'heart:' || found_id) then
		return null;
	end if;
	insert into private.hearts (resource_id) values (found_id) returning receipt into given;
	update private.resources set hearts = hearts + 1 where id = found_id;
	return given;
end
$$;

create or replace function private.take_heart(given uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
	heart private.hearts;
begin
	delete from private.hearts where receipt = given returning * into heart;
	if heart.receipt is null then
		return;
	end if;
	update private.messages set hearts = hearts - 1 where id = heart.message_id;
	update private.resources set hearts = hearts - 1 where id = heart.resource_id;
	delete from private.daily_visitors where day = private.today() and visitor = private.visitor_today() and item = 'heart:' || coalesce(heart.message_id, heart.resource_id);
end
$$;

create or replace function private.inbox_resources() returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	return (
		select coalesce(json_agg(json_build_object(
			'id', id, 'slug', slug, 'status', status, 'tags', tags, 'updatedAt', updated_at, 'titles', json_build_object('en', texts #>> '{en,title}', 'id', texts #>> '{id,title}'),
			'hearts', hearts, 'reads', reads
		) order by updated_at desc, id), '[]') from private.resources
	);
end
$$;

-- A draft is only known to the owner, so the card of a resource that went back to one is not shown.
create function private.reply_resource(resource uuid, for_owner boolean) returns json
language sql stable set search_path = ''
as $$
	select json_build_object('id', id, 'slug', slug, 'status', status, 'titles', json_build_object('en', texts #>> '{en,title}', 'id', texts #>> '{id,title}'))
	from private.resources where id = resource and (for_owner or status <> 'draft')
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
			'replyResource', private.reply_resource(reply_resource_id, true)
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
		'bodyBlocks', body_blocks, 'bodyImage', private.guest_image_of(id), 'replyBlocks', reply_blocks, 'replyImages', private.images_of(id),
		'replyResource', private.reply_resource(reply_resource_id, false)
	) order by shown_at desc), '[]')
	from (select * from private.messages where shown_at is not null order by shown_at desc limit 60) latest
$$;

-- The resource can be left out, as the page did before it had cards.
drop function public.save_reply(uuid, jsonb, jsonb, boolean);
drop function private.save_reply(uuid, jsonb, jsonb, boolean);
create function private.save_reply(message uuid, blocks jsonb, pictures jsonb, shown boolean, resource uuid) returns boolean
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
	set reply = words, reply_blocks = case when words is not null then cleaned end, reply_resource_id = resource,
		replied_at = case
			when words is null and pictures = '[]' and resource is null then null
			when reply is not null or had_pictures or reply_resource_id is not null then replied_at
			else date_trunc('minute', now())
		end,
		shown_at = case when shown then coalesce(shown_at, now()) end, is_read = true
	where id = message;
	if not found then
		return false;
	end if;

	update private.images set message_id = null, place = null, is_dropped = true where message_id = message and not is_guest;
	for picture in select value from jsonb_array_elements(pictures) loop
		update private.images set message_id = message, place = next_place, is_dropped = false
		where id = (picture ->> 'id')::uuid and signature is not null and message_id is null and resource_id is null and not is_guest;
		if not found then
			raise exception 'Unknown picture' using errcode = '22023';
		end if;
		next_place := next_place + 1;
	end loop;
	return true;
end
$$;

create function public.save_reply(message uuid, blocks jsonb, pictures jsonb, shown boolean, resource uuid default null) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.save_reply(message, blocks, pictures, shown, resource) $$;

create function public.read_resource(slug text, counts boolean) returns int
language sql volatile security invoker set search_path = ''
as $$ select private.read_resource(slug, counts) $$;

create function public.give_resource_heart(slug text) returns uuid
language sql volatile security invoker set search_path = ''
as $$ select private.give_resource_heart(slug) $$;

revoke all on function
	private.read_resource(text, boolean), private.give_resource_heart(text), private.reply_resource(uuid, boolean), private.save_reply(uuid, jsonb, jsonb, boolean, uuid),
	public.read_resource(text, boolean), public.give_resource_heart(text), public.save_reply(uuid, jsonb, jsonb, boolean, uuid)
from public, anon, authenticated;
grant execute on function private.save_reply(uuid, jsonb, jsonb, boolean, uuid), public.save_reply(uuid, jsonb, jsonb, boolean, uuid) to authenticated;
grant execute on function private.read_resource(text, boolean), private.give_resource_heart(text), public.read_resource(text, boolean), public.give_resource_heart(text) to anon;

notify pgrst, 'reload schema';
