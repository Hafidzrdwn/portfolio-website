-- Resources: notes the owner writes in both languages and shares by link or on the site.
create table private.resources (
	id uuid primary key default gen_random_uuid(),
	-- Given when the resource is shared for the first time. It never changes, or shared links would break.
	slug text unique,
	status text not null default 'draft' check (status in ('draft', 'link', 'public')),
	texts jsonb not null,
	tags text[] not null default '{}',
	created_at timestamptz not null default now(),
	updated_at timestamptz not null default now(),
	shared_at timestamptz,
	published_at timestamptz
);
alter table private.resources enable row level security;
revoke all on private.resources from public, anon, authenticated;

alter table private.images
	add column resource_id uuid references private.resources on delete set null,
	-- Taken out of its text, so it can be deleted right away.
	add column is_dropped boolean not null default false;
create index images_resource_id on private.images (resource_id) where resource_id is not null;

-- A message can be a picture alone.
alter table private.messages drop constraint messages_body_check, add constraint messages_body_check check (char_length(body) <= 500);

create function private.clean_items(items jsonb, with_links boolean) returns jsonb
language plpgsql immutable set search_path = ''
as $$
declare
	item jsonb;
	run jsonb;
	words text;
	runs jsonb;
	cleaned jsonb := '[]';
begin
	if jsonb_typeof(items) is distinct from 'array' then
		raise exception 'Invalid block' using errcode = '22023';
	end if;
	for item in select value from jsonb_array_elements(items) loop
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
				'italic', case when run -> 'italic' = 'true' then true end,
				'link', case when with_links and private.is_safe_link(run ->> 'link') then run ->> 'link' end
			)));
		end loop;
		if runs <> '[]' then
			cleaned := cleaned || jsonb_build_array(runs);
		end if;
	end loop;
	return cleaned;
end
$$;

create or replace function private.clean_blocks(blocks jsonb) returns jsonb
language plpgsql immutable set search_path = ''
as $$
declare
	block jsonb;
	kind text;
	items jsonb;
	cleaned jsonb := '[]';
begin
	if jsonb_typeof(blocks) is distinct from 'array' or octet_length(blocks::text) > 40000 then
		raise exception 'Invalid text' using errcode = '22023';
	end if;
	for block in select value from jsonb_array_elements(blocks) loop
		kind := block ->> 'kind';
		if kind is null or kind not in ('paragraph', 'bullets', 'numbers') then
			raise exception 'Invalid block' using errcode = '22023';
		end if;
		items := private.clean_items(block -> 'items', false);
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

-- The text of a resource also has subheadings, dividers, code and pictures.
create function private.clean_note(blocks jsonb) returns jsonb
language plpgsql immutable set search_path = ''
as $$
declare
	block jsonb;
	kind text;
	items jsonb;
	part jsonb;
	cleaned jsonb := '[]';
begin
	if jsonb_typeof(blocks) is distinct from 'array' or octet_length(blocks::text) > 200000 then
		raise exception 'Invalid text' using errcode = '22023';
	end if;
	for block in select value from jsonb_array_elements(blocks) loop
		kind := block ->> 'kind';
		part := null;
		case kind
			when 'paragraph', 'heading', 'bullets', 'numbers' then
				items := private.clean_items(block -> 'items', kind <> 'heading');
				if kind in ('paragraph', 'heading') and jsonb_array_length(items) > 1 then
					raise exception 'Invalid paragraph' using errcode = '22023';
				end if;
				if items <> '[]' then
					part := jsonb_build_object('kind', kind, 'items', items);
				end if;
			when 'divider' then
				part := jsonb_build_object('kind', kind);
			when 'code' then
				if btrim(coalesce(block ->> 'text', ''), E' \n\t') <> '' then
					part := jsonb_build_object('kind', kind, 'text', regexp_replace(replace(block ->> 'text', E'\r', ''), '[\u0001-\u0008\u000B-\u001F\u007F-\u009F\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'));
				end if;
			when 'image' then
				part := jsonb_build_object('kind', kind, 'id', (block ->> 'id')::uuid, 'caption', left(btrim(private.clean_run(coalesce(block ->> 'caption', ''))), 200));
			else
				raise exception 'Invalid block' using errcode = '22023';
		end case;
		if part is not null then
			cleaned := cleaned || jsonb_build_array(part);
		end if;
	end loop;
	return cleaned;
end
$$;

create function private.clean_texts(texts jsonb) returns jsonb
language sql immutable set search_path = ''
as $$
	select jsonb_object_agg(lang, jsonb_build_object(
		'title', left(btrim(private.clean_run(coalesce(texts #>> array[lang, 'title'], ''))), 100),
		'summary', left(btrim(private.clean_run(coalesce(texts #>> array[lang, 'summary'], ''))), 200),
		'blocks', private.clean_note(coalesce(texts #> array[lang, 'blocks'], '[]'))
	)) from unnest(array['en', 'id']) lang
$$;

create function private.clean_tags(tags text[]) returns text[]
language sql immutable set search_path = ''
as $$
	select coalesce(array_agg(tag order by place), '{}') from (
		select distinct on (lower(tag)) tag, place from (
			select left(btrim(private.clean_run(tag), ' #'), 24) as tag, place from unnest(tags) with ordinality typed (tag, place)
		) trimmed where tag <> '' order by lower(tag), place
	) kept
$$;

create function private.note_length(blocks jsonb) returns int
language sql immutable set search_path = ''
as $$
	select coalesce(sum(char_length(words #>> '{}')), 0)::int from (
		select jsonb_path_query(blocks, '$[*].items[*][*].text') union all select jsonb_path_query(blocks, '$[*].text') union all select jsonb_path_query(blocks, '$[*].caption')
	) written (words)
$$;

create function private.pictures_in(texts jsonb) returns uuid[]
language sql immutable set search_path = ''
as $$
	select coalesce(array_agg(distinct (id #>> '{}')::uuid), '{}') from jsonb_path_query(texts, '$.*.blocks[*] ? (@.kind == "image").id') id
$$;

-- The random end has 50 bits, so a resource shared by link cannot be found by guessing.
create function private.new_slug(title text) returns text
language sql volatile set search_path = ''
as $$
	select concat_ws('-',
		nullif(btrim(left(btrim(regexp_replace(lower(title), '[^a-z0-9]+', '-', 'g'), '-'), 60), '-'), ''),
		(select string_agg(substr('abcdefghijkmnpqrstuvwxyz23456789', 1 + get_byte(random.bytes, place) % 32, 1), '') from unnest(array[0, 1, 2, 3, 4, 5, 9, 10, 11, 12]) place)
	) from (select uuid_send(gen_random_uuid()) as bytes) random
$$;

create function private.resource_images(resource uuid) returns json
language sql stable set search_path = ''
as $$
	select coalesce(json_agg(json_build_object('id', id, 'signature', signature, 'width', width, 'height', height)), '[]') from private.images where resource_id = resource
$$;

create function private.inbox_resources() returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	return (
		select coalesce(json_agg(json_build_object(
			'id', id, 'slug', slug, 'status', status, 'tags', tags, 'updatedAt', updated_at, 'titles', json_build_object('en', texts #>> '{en,title}', 'id', texts #>> '{id,title}')
		) order by updated_at desc, id), '[]') from private.resources
	);
end
$$;

create function private.owned_resource(resource uuid) returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	return (
		select json_build_object('id', id, 'slug', slug, 'status', status, 'tags', tags, 'updatedAt', updated_at, 'texts', texts, 'images', private.resource_images(id))
		from private.resources where id = resource
	);
end
$$;

-- Without an id a new resource is made.
create function private.save_resource(resource uuid, texts jsonb, tags text[], status text) returns json
language plpgsql security definer set search_path = ''
as $$
declare
	max_resources constant int := 200;
	max_length constant int := 10000;
	max_pictures constant int := 5;
	max_tags constant int := 3;
	new_texts jsonb;
	new_tags text[];
	pictures uuid[];
	kept private.resources;
begin
	perform private.check_owner();
	if status is null or status not in ('draft', 'link', 'public') then
		raise exception 'Invalid status' using errcode = '22023';
	end if;
	new_texts := private.clean_texts(texts);
	new_tags := private.clean_tags(tags);
	pictures := private.pictures_in(new_texts);
	if cardinality(pictures) > max_pictures or cardinality(new_tags) > max_tags then
		raise exception 'Too many pictures or tags' using errcode = '22023';
	end if;
	if greatest(private.note_length(new_texts #> '{en,blocks}'), private.note_length(new_texts #> '{id,blocks}')) > max_length then
		return json_build_object('error', 'long');
	end if;
	if status <> 'draft' and exists (
		select from jsonb_each(new_texts) written (lang, note) where note ->> 'title' = '' or note ->> 'summary' = '' or note -> 'blocks' = '[]'
	) then
		return json_build_object('error', 'incomplete');
	end if;

	if resource is null then
		perform pg_advisory_xact_lock(hashtext('private.resources'));
		if (select count(*) from private.resources) >= max_resources then
			return json_build_object('error', 'full');
		end if;
		insert into private.resources (texts, tags) values (new_texts, new_tags) returning * into kept;
	else
		select * into kept from private.resources stored where stored.id = resource for update;
		if not found then
			return json_build_object('error', 'gone');
		end if;
	end if;

	if exists (
		select from unnest(pictures) wanted where not exists (
			select from private.images image
			where image.id = wanted and image.signature is not null and not image.is_guest and image.message_id is null and (image.resource_id is null or image.resource_id = kept.id)
		)
	) then
		-- Undoes the row that was just made.
		if resource is null then
			delete from private.resources stored where stored.id = kept.id;
		end if;
		return json_build_object('error', 'picture');
	end if;
	update private.images image set resource_id = null, is_dropped = true where image.resource_id = kept.id and image.id <> all (pictures);
	update private.images image set resource_id = kept.id, is_dropped = false where image.id = any (pictures);

	update private.resources stored set
		texts = new_texts,
		tags = new_tags,
		status = save_resource.status,
		slug = case when save_resource.status = 'draft' then stored.slug else coalesce(stored.slug, private.new_slug(new_texts #>> '{en,title}')) end,
		shared_at = case when save_resource.status = 'draft' then stored.shared_at else coalesce(stored.shared_at, now()) end,
		published_at = case when save_resource.status = 'public' then coalesce(stored.published_at, now()) else stored.published_at end,
		updated_at = case when stored.texts = new_texts and stored.tags = new_tags then stored.updated_at else now() end
	where stored.id = kept.id returning * into kept;
	return json_build_object('id', kept.id, 'slug', kept.slug, 'status', kept.status, 'tags', kept.tags, 'updatedAt', kept.updated_at);
end
$$;

create function private.delete_resource(resource uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	update private.images set is_dropped = true where resource_id = resource;
	delete from private.resources where id = resource;
	return found;
end
$$;

create function private.shown_resources(lang text) returns json
language sql stable security definer set search_path = ''
as $$
	select coalesce(json_agg(json_build_object(
		'slug', slug, 'title', texts #>> array[lang, 'title'], 'summary', texts #>> array[lang, 'summary'], 'tags', tags, 'sharedAt', published_at, 'updatedAt', updated_at
	) order by published_at desc, id), '[]')
	from private.resources where status = 'public' and lang in ('en', 'id')
$$;

create function private.shared_resource(slug text, lang text) returns json
language sql stable security definer set search_path = ''
as $$
	select json_build_object(
		'slug', stored.slug, 'title', texts #>> array[lang, 'title'], 'summary', texts #>> array[lang, 'summary'], 'blocks', texts #> array[lang, 'blocks'],
		'tags', tags, 'listed', status = 'public', 'sharedAt', coalesce(published_at, shared_at), 'updatedAt', updated_at, 'images', private.resource_images(id)
	)
	from private.resources stored where stored.slug = shared_resource.slug and status <> 'draft' and lang in ('en', 'id')
$$;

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

create or replace function private.delete_message(message uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	update private.images set is_dropped = true where message_id = message;
	delete from private.messages where id = message;
	return found;
end
$$;

create or replace function private.request_guest_image() returns json
language plpgsql security definer set search_path = ''
as $$
declare
	max_images constant int := 400;
	max_a_day constant int := 20;
	max_each constant int := 3;
	guest constant text := private.visitor_today();
	ticket uuid;
begin
	-- After the last message of the day a picture could only be left behind.
	if guest is null or exists (select from private.daily_visitors seen where seen.day = private.today() and seen.visitor = guest and seen.item = 'message:5') then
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
		if private.first_today(guest, 'image:' || slot) then
			insert into private.images (is_guest) values (true) returning id into ticket;
			return json_build_object('id', ticket);
		end if;
	end loop;
	return json_build_object('error', 'limit');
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
			return json_build_object('alias', picked);
		end if;
	end loop;
	return json_build_object('error', 'limit');
end
$$;

-- A picture is sent together with its text, so one that belongs to nothing after an hour was left behind.
-- A picture of a visitor goes after 30 days, unless the message is shown or saved.
create or replace function private.expired_images() returns setof uuid
language sql stable set search_path = ''
as $$
	select image.id from private.images image left join private.messages message on message.id = image.message_id
	where (message.id is null and image.resource_id is null and (image.is_dropped or image.requested_at < now() - interval '1 hour'))
		or (image.is_guest and image.requested_at < now() - interval '30 days' and message.shown_at is null and message.saved_at is null)
$$;

create or replace function private.record_visit(page text, lang text, source text) returns integer
language plpgsql security definer set search_path = ''
as $$
declare
	visitor text := private.visitor_today();
	agent text := private.request_header('user-agent');
	country text := private.request_header('cf-ipcountry');
begin
	if visitor is null then
		return private.visits_this_month();
	end if;

	if private.first_today(visitor, 'visit') then
		insert into private.monthly_visits as visits (month, total) values (date_trunc('month', private.today())::date, 1)
		on conflict (month) do update set total = visits.total + 1;
		perform private.count_up('visit', 'all');
		perform private.count_up('hour', to_char(now() at time zone 'Asia/Jakarta', 'HH24'));
		perform private.count_up('source', case when source in ('direct', 'google', 'linkedin', 'github', 'instagram', 'whatsapp') then source else 'other' end);
		perform private.count_up('country', case when country ~ '^[A-Z]{2}$' and country <> 'XX' then country else 'other' end);
		perform private.count_up('device', private.device_of(agent));
		perform private.count_up('browser', private.browser_of(agent));
	end if;
	if page in ('home', 'playground', 'analytics', 'messages', 'resources') and private.first_today(visitor, 'page:' || page) then
		perform private.count_up('page', page);
	end if;
	if lang in ('en', 'id') and private.first_today(visitor, 'lang:' || lang) then
		perform private.count_up('lang', lang);
	end if;
	return private.visits_this_month();
end
$$;

create function public.inbox_resources() returns json
language sql volatile security invoker set search_path = ''
as $$ select private.inbox_resources() $$;

create function public.owned_resource(resource uuid) returns json
language sql volatile security invoker set search_path = ''
as $$ select private.owned_resource(resource) $$;

create function public.save_resource(resource uuid, texts jsonb, tags text[], status text) returns json
language sql volatile security invoker set search_path = ''
as $$ select private.save_resource(resource, texts, tags, status) $$;

create function public.delete_resource(resource uuid) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.delete_resource(resource) $$;

create function public.shown_resources(lang text) returns json
language sql volatile security invoker set search_path = ''
as $$ select private.shown_resources(lang) $$;

create function public.shared_resource(slug text, lang text) returns json
language sql volatile security invoker set search_path = ''
as $$ select private.shared_resource(slug, lang) $$;

-- The page that still called this one is no longer online.
drop function public.send_message(text, text, text);
drop function private.send_message(text, text, text);

revoke all on function
	private.clean_items(jsonb, boolean), private.clean_note(jsonb), private.clean_texts(jsonb), private.clean_tags(text[]), private.note_length(jsonb), private.pictures_in(jsonb), private.new_slug(text), private.resource_images(uuid),
	private.inbox_resources(), private.owned_resource(uuid), private.save_resource(uuid, jsonb, text[], text), private.delete_resource(uuid), private.shown_resources(text), private.shared_resource(text, text),
	public.inbox_resources(), public.owned_resource(uuid), public.save_resource(uuid, jsonb, text[], text), public.delete_resource(uuid), public.shown_resources(text), public.shared_resource(text, text)
from public, anon, authenticated;
grant execute on function
	private.inbox_resources(), private.owned_resource(uuid), private.save_resource(uuid, jsonb, text[], text), private.delete_resource(uuid),
	public.inbox_resources(), public.owned_resource(uuid), public.save_resource(uuid, jsonb, text[], text), public.delete_resource(uuid)
to authenticated;
grant execute on function private.shown_resources(text), private.shared_resource(text, text), public.shown_resources(text), public.shared_resource(text, text) to anon;

notify pgrst, 'reload schema';
