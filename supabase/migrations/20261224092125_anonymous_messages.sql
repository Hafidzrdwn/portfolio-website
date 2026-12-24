-- Anonymous messages. Nothing in this table says who wrote one, and the browser never gets to read it directly.
create table private.messages (
	id uuid primary key default gen_random_uuid(),
	-- Rounded to the hour, so a message cannot be matched with a visit or a server log by its time.
	sent_at timestamptz not null default date_trunc('hour', now()),
	kind text not null check (kind in ('hello', 'message', 'idea', 'critique', 'advice')),
	body text not null check (char_length(body) between 2 and 500),
	-- Picks a pseudonym from the lists in src/data/aliases.ts.
	alias smallint not null check (alias between 0 and 399),
	is_read boolean not null default false,
	reply text check (char_length(reply) between 1 and 500),
	-- Empty until the owner decides to show the message on the site.
	shown_at timestamptz,
	hearts integer not null default 0
);
create index messages_sent_at on private.messages (sent_at desc);
create index messages_shown_at on private.messages (shown_at desc) where shown_at is not null;
alter table private.messages enable row level security;
revoke all on private.messages from public, anon, authenticated;

-- Drops control characters and the invisible marks that can flip or fake text, and long runs of empty lines.
create function private.clean_text(body text) returns text
language sql immutable set search_path = ''
as $$
	select btrim(regexp_replace(
		regexp_replace(replace(body, E'\r', ''), '[\u0001-\u0008\u000B-\u001F\u007F-\u009F\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'),
		E'\\n{3,}', E'\n\n', 'g'
	), E' \n\t')
$$;

create function private.has_link(body text) returns boolean
language sql immutable set search_path = ''
as $$
	select body ~* '(https?:|www\.|[[:alnum:]-]\.(com|net|org|info|xyz|top|shop|site|online|link|click|store|ru|cn|ly|gg)\y|[[:alnum:]-]\.[a-z]{2,}/[[:alnum:]])'
$$;

-- Answers {"alias": n} when the message is in, or {"error": reason}. The trap is a field people never see, so whoever fills it in is a bot.
create function private.send_message(kind text, body text, trap text) returns json
language plpgsql security definer set search_path = ''
as $$
declare
	daily_limit constant int := 5;
	-- Keeps a flood from many addresses inside the free plan.
	site_limit constant int := 200;
	picked constant smallint := floor(random() * 400);
	content text := private.clean_text(body);
	visitor text;
begin
	if coalesce(trap, '') <> '' then
		return json_build_object('alias', picked);
	end if;
	if kind is null or kind not in ('hello', 'message', 'idea', 'critique', 'advice') then
		return json_build_object('error', 'failed');
	end if;
	if content is null or char_length(content) not between 2 and 500 then
		return json_build_object('error', 'length');
	end if;
	if private.has_link(content) then
		return json_build_object('error', 'link');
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
			insert into private.messages (kind, body, alias) values (kind, content, picked);
			return json_build_object('alias', picked);
		end if;
	end loop;
	return json_build_object('error', 'limit');
end
$$;

create function private.shown_messages() returns json
language sql stable security definer set search_path = ''
as $$
	select coalesce(json_agg(json_build_object(
		'id', id, 'day', (sent_at at time zone 'Asia/Jakarta')::date, 'kind', kind, 'body', body, 'alias', alias, 'reply', reply, 'hearts', hearts
	) order by shown_at desc), '[]')
	from (select * from private.messages where shown_at is not null order by shown_at desc limit 60) latest
$$;

-- One heart per person per day for each message, and only for messages that are shown.
create function private.heart_message(message uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
	visitor text;
begin
	if not exists (select from private.messages where id = message and shown_at is not null) then
		return;
	end if;
	visitor := private.visitor_today();
	if visitor is not null and private.first_today(visitor, 'heart:' || message) then
		update private.messages set hearts = hearts + 1 where id = message;
	end if;
end
$$;

create function public.send_message(kind text, body text, trap text) returns json
language sql volatile security invoker set search_path = ''
as $$ select private.send_message(kind, body, trap) $$;

create function public.shown_messages() returns json
language sql stable security invoker set search_path = ''
as $$ select private.shown_messages() $$;

create function public.heart_message(message uuid) returns void
language sql volatile security invoker set search_path = ''
as $$ select private.heart_message(message) $$;

revoke all on function private.clean_text(text), private.has_link(text), private.send_message(text, text, text), private.shown_messages(), private.heart_message(uuid) from public, anon, authenticated;
revoke all on function public.send_message(text, text, text), public.shown_messages(), public.heart_message(uuid) from public, anon, authenticated;

grant execute on function private.send_message(text, text, text), private.shown_messages(), private.heart_message(uuid) to anon;
grant execute on function public.send_message(text, text, text), public.shown_messages(), public.heart_message(uuid) to anon;
