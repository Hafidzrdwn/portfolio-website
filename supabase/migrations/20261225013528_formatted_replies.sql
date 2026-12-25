-- Replies can be formatted and carry pictures. The text is stored as a list of blocks, never as HTML, and rebuilt here from the parts that are allowed.
-- The pictures live in Cloudinary. This table hands out the upload tickets and knows which reply a picture belongs to.
create table private.images (
	id uuid primary key default gen_random_uuid(),
	requested_at timestamptz not null default now(),
	redeemed_at timestamptz,
	message_id uuid references private.messages (id) on delete set null,
	place smallint check (place between 0 and 2),
	signature text check (signature ~ '^[A-Za-z0-9_-]{22}$'),
	width smallint check (width between 1 and 1600),
	height smallint check (height between 1 and 1600),
	constraint images_complete check (message_id is null or num_nulls(place, signature, width, height) = 0)
);
create index images_message_id on private.images (message_id, place);
create index images_requested_at on private.images (requested_at);
alter table private.images enable row level security;
revoke all on private.images from public, anon, authenticated;

alter table private.messages add column reply_blocks jsonb;

create function private.is_safe_link(address text) returns boolean
language sql immutable set search_path = ''
as $$
	select char_length(address) <= 500
		and address ~* '^https://([a-z0-9-]+\.)+[a-z][a-z0-9-]*[a-z0-9](:[0-9]{1,5})?([/?#][!-~]*)?$'
		and address !~ '["<>\\`]'
$$;

create function private.clean_run(words text) returns text
language sql immutable set search_path = ''
as $$
	select regexp_replace(regexp_replace(words, '[\n\r\t]+', ' ', 'g'), '[\u0001-\u001F\u007F-\u009F\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g')
$$;

create function private.clean_blocks(blocks jsonb) returns jsonb
language plpgsql immutable set search_path = ''
as $$
declare
	block jsonb;
	item jsonb;
	run jsonb;
	kind text;
	words text;
	address text;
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
				address := run ->> 'link';
				if jsonb_typeof(run -> 'text') is distinct from 'string' or (address is not null and not private.is_safe_link(address)) then
					raise exception 'Invalid words' using errcode = '22023';
				end if;
				words := private.clean_run(run ->> 'text');
				continue when words = '';
				runs := runs || jsonb_build_array(jsonb_strip_nulls(jsonb_build_object(
					'text', words,
					'bold', case when run -> 'bold' = 'true' then true end,
					'italic', case when run -> 'italic' = 'true' then true end,
					'link', address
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

-- The words alone, for the search, the story and the length.
create function private.text_of(blocks jsonb) returns text
language sql immutable set search_path = ''
as $$
	select nullif(btrim(string_agg(line, E'\n' order by block_number, item_number)), '')
	from (
		select block.number as block_number, item.number as item_number,
			case block.value ->> 'kind' when 'bullets' then '• ' when 'numbers' then item.number || '. ' else '' end
			|| (select string_agg(run.value ->> 'text', '' order by run.number) from jsonb_array_elements(item.value) with ordinality run (value, number)) as line
		from jsonb_array_elements(blocks) with ordinality block (value, number), jsonb_array_elements(block.value -> 'items') with ordinality item (value, number)
	) lines
$$;

create function private.images_of(message uuid) returns json
language sql stable set search_path = ''
as $$
	select coalesce(json_agg(json_build_object('id', id, 'signature', signature, 'width', width, 'height', height) order by place), '[]')
	from private.images where message_id = message
$$;

create or replace function private.inbox_messages() returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	return (
		select coalesce(json_agg(json_build_object(
			'id', id, 'sentAt', sent_at, 'kind', kind, 'body', body, 'alias', alias, 'read', is_read, 'reply', reply, 'shown', shown_at is not null, 'hearts', hearts,
			'saved', saved_at is not null, 'shared', shared_at is not null, 'replyBlocks', reply_blocks, 'replyImages', private.images_of(id)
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
		'replyBlocks', reply_blocks, 'replyImages', private.images_of(id)
	) order by shown_at desc), '[]')
	from (select * from private.messages where shown_at is not null order by shown_at desc limit 60) latest
$$;

-- The page from before this change still saves plain text. A changed text loses its formatting, an unchanged one keeps it.
create or replace function private.answer_message(message uuid, answer text, shown boolean) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
	words constant text := nullif(private.clean_text(answer), '');
begin
	perform private.check_owner();
	update private.messages
	set reply_blocks = case when reply is not distinct from words then reply_blocks end, reply = words,
		shown_at = case when shown then coalesce(shown_at, now()) end, is_read = true
	where id = message;
	return found;
end
$$;

-- Saves the formatted reply, its pictures and whether the site shows the message. Pictures that fall out are deleted by the clean-up.
create function private.save_reply(message uuid, blocks jsonb, pictures jsonb, shown boolean) returns boolean
language plpgsql security definer set search_path = ''
as $$
declare
	max_pictures constant int := 3;
	cleaned jsonb;
	words text;
	picture jsonb;
	next_place int := 0;
begin
	perform private.check_owner();
	cleaned := private.clean_blocks(blocks);
	words := private.text_of(cleaned);
	update private.messages
	set reply = words, reply_blocks = case when words is not null then cleaned end,
		shown_at = case when shown then coalesce(shown_at, now()) end, is_read = true
	where id = message;
	if not found then
		return false;
	end if;

	if jsonb_typeof(pictures) is distinct from 'array' or jsonb_array_length(pictures) > max_pictures then
		raise exception 'Invalid pictures' using errcode = '22023';
	end if;
	update private.images set message_id = null, place = null where message_id = message;
	for picture in select value from jsonb_array_elements(pictures) loop
		update private.images
		set message_id = message, place = next_place, signature = picture ->> 'signature', width = (picture ->> 'width')::smallint, height = (picture ->> 'height')::smallint
		where id = (picture ->> 'id')::uuid and redeemed_at is not null and message_id is null;
		if not found then
			raise exception 'Unknown picture' using errcode = '22023';
		end if;
		next_place := next_place + 1;
	end loop;
	return true;
end
$$;

-- A ticket for one upload within ten minutes. The numbers keep the pictures far inside the free plan of Cloudinary, which other projects share.
create function private.request_image() returns json
language plpgsql security definer set search_path = ''
as $$
declare
	max_images constant int := 500;
	max_a_day constant int := 30;
	ticket uuid;
begin
	perform private.check_owner();
	-- One at a time, or two requests could both take the last place.
	perform pg_advisory_xact_lock(hashtext('private.images'));
	if (select count(*) from private.images) >= max_images then
		return json_build_object('error', 'full');
	end if;
	if (select count(*) from private.images where requested_at > now() - interval '1 day') >= max_a_day then
		return json_build_object('error', 'limit');
	end if;
	insert into private.images default values returning id into ticket;
	return json_build_object('id', ticket);
end
$$;

-- Called by the server function that receives the picture. A ticket works once, so knowing an old one is worth nothing.
create function private.redeem_image(ticket uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	update private.images set redeemed_at = now() where id = ticket and redeemed_at is null and requested_at > now() - interval '10 minutes';
	return found;
end
$$;

-- A day of rest, so a picture in a reply that is still being written stays.
create function private.unused_images() returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	return (
		select coalesce(json_agg(id), '[]')
		from (select id from private.images where message_id is null and requested_at < now() - interval '1 day' order by requested_at limit 100) unused
	);
end
$$;

create function private.forget_images(forgotten uuid[]) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	delete from private.images where id = any (forgotten) and message_id is null and requested_at < now() - interval '1 day';
	return found;
end
$$;

create function public.save_reply(message uuid, blocks jsonb, pictures jsonb, shown boolean) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.save_reply(message, blocks, pictures, shown) $$;

create function public.request_image() returns json
language sql volatile security invoker set search_path = ''
as $$ select private.request_image() $$;

create function public.redeem_image(ticket uuid) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.redeem_image(ticket) $$;

create function public.unused_images() returns json
language sql volatile security invoker set search_path = ''
as $$ select private.unused_images() $$;

create function public.forget_images(forgotten uuid[]) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.forget_images(forgotten) $$;

revoke all on function private.is_safe_link(text), private.clean_run(text), private.clean_blocks(jsonb), private.text_of(jsonb), private.images_of(uuid), private.save_reply(uuid, jsonb, jsonb, boolean), private.request_image(), private.redeem_image(uuid), private.unused_images(), private.forget_images(uuid[]) from public, anon, authenticated;
revoke all on function public.save_reply(uuid, jsonb, jsonb, boolean), public.request_image(), public.redeem_image(uuid), public.unused_images(), public.forget_images(uuid[]) from public, anon, authenticated;
grant execute on function private.save_reply(uuid, jsonb, jsonb, boolean), private.request_image(), private.unused_images(), private.forget_images(uuid[]) to authenticated;
grant execute on function public.save_reply(uuid, jsonb, jsonb, boolean), public.request_image(), public.unused_images(), public.forget_images(uuid[]) to authenticated;
grant execute on function private.redeem_image(uuid), public.redeem_image(uuid) to anon;

notify pgrst, 'reload schema';
