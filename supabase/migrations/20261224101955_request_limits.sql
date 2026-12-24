-- Every API request passes private.limit_requests() first: 120 a minute for each address, then an answer 429 without doing any work.

-- Unlogged, because losing the counts in a crash costs nothing.
create unlogged table private.request_counts (
	network text not null,
	minute timestamptz not null,
	total integer not null,
	primary key (network, minute)
);
create index request_counts_minute on private.request_counts (minute);
alter table private.request_counts enable row level security;
revoke all on private.request_counts from public, anon, authenticated;

-- The address of the request, mixed with a random value that is thrown away every day.
create function private.network_today() returns text
language plpgsql set search_path = ''
as $$
declare
	today date := private.today();
	-- Set by Cloudflare in front of the API, a visitor cannot choose it.
	address inet := private.request_header('cf-connecting-ip')::inet;
begin
	if address is null then
		return null;
	end if;
	-- One home gets a whole IPv6 /64.
	if family(address) = 6 then
		address := network(set_masklen(address, 64));
	end if;

	insert into private.visit_days (day) values (today) on conflict do nothing;
	if found then
		delete from private.visit_days where day < today;
	end if;
	return (select encode(sha256(convert_to(salt::text || address::text, 'UTF8')), 'hex') from private.visit_days where day = today);
end
$$;

create or replace function private.visitor_today() returns text
language plpgsql set search_path = ''
as $$
begin
	if coalesce(private.request_header('user-agent'), 'bot') ~* 'bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit' then
		return null;
	end if;
	return private.network_today();
end
$$;

create function private.limit_requests() returns void
language plpgsql security definer set search_path = ''
as $$
declare
	per_minute constant int := 120;
	this_minute constant timestamptz := date_trunc('minute', now());
	visitor text;
	requests int;
begin
	if current_setting('role', true) not in ('anon', 'authenticated') then
		return;
	end if;
	-- A read-only request cannot be counted. That is every GET, and a POST to a function that is not volatile. The site only sends POST.
	if current_setting('transaction_read_only') = 'on' then
		raise sqlstate 'PGRST' using
			message = json_build_object('code', '405', 'message', 'Use POST', 'details', null, 'hint', 'Public functions have to be volatile')::text,
			detail = json_build_object('status', 405, 'headers', json_build_object('Allow', 'POST'))::text;
	end if;

	visitor := private.network_today();
	if visitor is null then
		return;
	end if;
	insert into private.request_counts as counts (network, minute, total) values (visitor, this_minute, 1)
	on conflict (network, minute) do update set total = counts.total + 1
	returning total into requests;
	if requests > per_minute then
		raise sqlstate 'PGRST' using
			message = json_build_object('code', '429', 'message', 'Too many requests', 'details', null, 'hint', null)::text,
			detail = json_build_object('status', 429, 'headers', json_build_object('Retry-After', '60'))::text;
	end if;
	if requests = 1 then
		delete from private.request_counts where minute < this_minute;
	end if;
end
$$;

revoke all on function private.network_today(), private.limit_requests() from public, anon, authenticated;
grant usage on schema private to service_role;
grant execute on function private.limit_requests() to anon, authenticated, service_role;

alter function public.visits_this_month() volatile;
alter function public.visit_stats(text) volatile;
alter function public.shown_messages() volatile;
alter function public.inbox_messages() volatile;

-- As before, but text far over the limit is turned away before the slower checks read it.
create or replace function private.send_message(kind text, body text, trap text) returns json
language plpgsql security definer set search_path = ''
as $$
declare
	daily_limit constant int := 5;
	-- Keeps a flood from many addresses inside the free plan.
	site_limit constant int := 200;
	picked constant smallint := floor(random() * 400);
	content text;
	visitor text;
begin
	if coalesce(trap, '') <> '' then
		return json_build_object('alias', picked);
	end if;
	if kind is null or kind not in ('hello', 'message', 'idea', 'critique', 'advice') then
		return json_build_object('error', 'failed');
	end if;
	if octet_length(body) > 8000 then
		return json_build_object('error', 'length');
	end if;
	content := private.clean_text(body);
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

-- New tables and functions start closed. Without this, forgetting a revoke would open them to everyone.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;

alter role authenticator set pgrst.db_pre_request = 'private.limit_requests';
notify pgrst, 'reload config';
notify pgrst, 'reload schema';
