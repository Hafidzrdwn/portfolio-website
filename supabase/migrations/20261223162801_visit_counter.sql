-- Visits per month, one per visitor per day. The browser can only call the two public functions, never the tables.
create schema if not exists private;

create table private.monthly_visits (
	month date primary key,
	total integer not null default 0
);

-- The salt goes away with its day, so the hashes can never be traced back to an address.
create table private.visit_days (
	day date primary key,
	salt uuid not null default gen_random_uuid()
);

create table private.daily_visitors (
	day date not null references private.visit_days on delete cascade,
	visitor text not null,
	primary key (day, visitor)
);

alter table private.monthly_visits enable row level security;
alter table private.visit_days enable row level security;
alter table private.daily_visitors enable row level security;

create function private.today() returns date
language sql stable set search_path = ''
as $$ select (now() at time zone 'Asia/Jakarta')::date $$;

create function private.visits_this_month() returns integer
language sql stable security definer set search_path = ''
as $$
	select coalesce((select total from private.monthly_visits where month = date_trunc('month', private.today())::date), 0)
$$;

create function private.record_visit() returns integer
language plpgsql security definer set search_path = ''
as $$
declare
	today date := private.today();
	-- Set by Cloudflare in front of the API, a visitor cannot choose it.
	address inet := (current_setting('request.headers', true)::json ->> 'cf-connecting-ip')::inet;
begin
	if address is null then
		return private.visits_this_month();
	end if;
	-- One home gets a whole IPv6 /64.
	if family(address) = 6 then
		address := network(set_masklen(address, 64));
	end if;

	insert into private.visit_days (day) values (today) on conflict do nothing;
	if found then
		delete from private.visit_days where day < today;
	end if;

	insert into private.daily_visitors (day, visitor)
	select today, encode(sha256(convert_to(salt::text || address::text, 'UTF8')), 'hex') from private.visit_days where day = today
	on conflict do nothing;
	if found then
		insert into private.monthly_visits as visits (month, total) values (date_trunc('month', today)::date, 1)
		on conflict (month) do update set total = visits.total + 1;
	end if;

	return private.visits_this_month();
end
$$;

create function public.record_visit() returns integer
language sql volatile security invoker set search_path = ''
as $$ select private.record_visit() $$;

create function public.visits_this_month() returns integer
language sql stable security invoker set search_path = ''
as $$ select private.visits_this_month() $$;

revoke all on all tables in schema private from public, anon, authenticated;
revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.record_visit(), public.visits_this_month() from public, anon, authenticated;

grant usage on schema private to anon;
grant execute on function private.record_visit(), private.visits_this_month() to anon;
grant execute on function public.record_visit(), public.visits_this_month() to anon;
