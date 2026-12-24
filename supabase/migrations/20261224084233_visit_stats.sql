-- What the analytics page shows: how often, never who. The browser can only call the public functions, never the tables.
create table private.daily_counts (
	day date not null,
	kind text not null,
	name text not null,
	total integer not null default 0,
	primary key (day, kind, name)
);
alter table private.daily_counts enable row level security;
revoke all on private.daily_counts from public, anon, authenticated;

-- One person now counts once a day for each thing they do, not only for their visit.
alter table private.daily_visitors add column item text not null default 'visit';
alter table private.daily_visitors drop constraint daily_visitors_pkey, add primary key (day, visitor, item);

insert into private.daily_counts (day, kind, name, total)
select day, 'visit', 'all', count(*) from private.daily_visitors group by day;

create function private.request_header(name text) returns text
language sql stable set search_path = ''
as $$ select current_setting('request.headers', true)::json ->> name $$;

create function private.device_of(agent text) returns text
language sql immutable set search_path = ''
as $$
	select case
		when agent ~* 'ipad|tablet' or (agent ~* 'android' and agent !~* 'mobile') then 'tablet'
		when agent ~* 'mobi|iphone|android' then 'phone'
		else 'desktop'
	end
$$;

-- Most browsers also name Chrome and Safari, so those two come last.
create function private.browser_of(agent text) returns text
language sql immutable set search_path = ''
as $$
	select case
		when agent ~ 'Edg' then 'edge'
		when agent ~ 'OPR/|Opera' then 'opera'
		when agent ~ 'SamsungBrowser' then 'samsung'
		when agent ~ 'Firefox|FxiOS' then 'firefox'
		when agent ~ 'Chrome|CriOS' then 'chrome'
		when agent ~ 'Safari' then 'safari'
		else 'other'
	end
$$;

-- A hash that only means something today, or nothing for bots and calls that skip Cloudflare.
create function private.visitor_today() returns text
language plpgsql volatile set search_path = ''
as $$
declare
	today date := private.today();
	-- Set by Cloudflare in front of the API, a visitor cannot choose it.
	address inet := private.request_header('cf-connecting-ip')::inet;
	agent text := coalesce(private.request_header('user-agent'), 'bot');
begin
	if address is null or agent ~* 'bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit' then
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

create function private.first_today(visitor text, item text) returns boolean
language plpgsql volatile set search_path = ''
as $$
begin
	insert into private.daily_visitors (day, visitor, item) values (private.today(), visitor, item) on conflict do nothing;
	return found;
end
$$;

create function private.count_up(kind text, name text) returns void
language sql volatile set search_path = ''
as $$
	insert into private.daily_counts as counts (day, kind, name, total) values (private.today(), kind, name, 1)
	on conflict (day, kind, name) do update set total = counts.total + 1
$$;

drop function public.record_visit();
drop function private.record_visit();

-- Every name is checked against a fixed list, so a made-up call can never fill the table with its own words.
create function private.record_visit(page text, lang text, source text) returns integer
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
	if page in ('home', 'playground', 'analytics', 'messages') and private.first_today(visitor, 'page:' || page) then
		perform private.count_up('page', page);
	end if;
	if lang in ('en', 'id') and private.first_today(visitor, 'lang:' || lang) then
		perform private.count_up('lang', lang);
	end if;
	return private.visits_this_month();
end
$$;

create function private.record_action(action text) returns void
language plpgsql security definer set search_path = ''
as $$
declare
	visitor text;
begin
	if action is null or action not in ('cv', 'project') then
		return;
	end if;
	visitor := private.visitor_today();
	if visitor is not null and private.first_today(visitor, 'action:' || action) then
		perform private.count_up('action', action);
	end if;
end
$$;

-- span is week, month or year. A year is twelve calendar months, one bar each, the others get one bar per day.
create function private.visit_stats(span text) returns json
language sql stable security definer set search_path = ''
as $$
	with frame as (
		select
			private.today() as last,
			case span
				when 'week' then private.today() - 6
				when 'year' then (date_trunc('month', private.today()) - interval '11 months')::date
				else private.today() - 29
			end as first,
			case when span = 'year' then 'month' else 'day' end as step,
			(select min(day) from private.daily_counts) as since
	),
	shown as (
		select counts.* from private.daily_counts counts, frame where counts.day between frame.first and frame.last
	),
	series as (
		select bar::date as start, coalesce(sum(shown.total), 0)::int as total
		from frame
		cross join generate_series(frame.first::timestamp, frame.last::timestamp, ('1 ' || frame.step)::interval) bar
		left join shown on shown.kind = 'visit' and date_trunc(frame.step, shown.day::timestamp) = bar
		group by bar
	),
	groups as (
		select kind, name, sum(total)::int as total from shown where kind not in ('visit', 'hour') group by kind, name
	),
	hours as (
		select extract(isodow from day)::int - 1 as weekday, name::int as hour, sum(total)::int as total from shown where kind = 'hour' group by 1, 2
	)
	select json_build_object(
		'since', frame.since,
		'total', (select coalesce(sum(total), 0) from series),
		'before', case when frame.since <= frame.first - (frame.last - frame.first + 1) then (
			select coalesce(sum(total), 0) from private.daily_counts
			where kind = 'visit' and day >= frame.first - (frame.last - frame.first + 1) and day < frame.first
		) end,
		'allTime', (select coalesce(sum(total), 0) from private.daily_counts where kind = 'visit'),
		'series', (select json_agg(json_build_object('start', start, 'total', total) order by start) from series),
		'groups', (select coalesce(json_object_agg(kind, names), '{}') from (
			select kind, json_agg(json_build_object('name', name, 'total', total) order by total desc, name) as names from groups group by kind
		) kinds),
		'hours', (select coalesce(json_agg(json_build_array(weekday, hour, total)), '[]') from hours)
	) from frame
$$;

create function public.record_visit(page text, lang text, source text) returns integer
language sql volatile security invoker set search_path = ''
as $$ select private.record_visit(page, lang, source) $$;

create function public.record_action(action text) returns void
language sql volatile security invoker set search_path = ''
as $$ select private.record_action(action) $$;

create function public.visit_stats(span text) returns json
language sql stable security invoker set search_path = ''
as $$ select private.visit_stats(span) $$;

revoke all on all functions in schema private from public, anon, authenticated;
revoke all on function public.record_visit(text, text, text), public.record_action(text), public.visit_stats(text) from public, anon, authenticated;

grant execute on function private.visits_this_month(), private.record_visit(text, text, text), private.record_action(text), private.visit_stats(text) to anon;
grant execute on function public.record_visit(text, text, text), public.record_action(text), public.visit_stats(text) to anon;
