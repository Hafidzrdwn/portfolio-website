-- A heart can be taken back. Whoever gives one gets a random receipt, because the daily visitor hash is gone the next day.
create table private.hearts (
	receipt uuid primary key default gen_random_uuid(),
	message_id uuid not null references private.messages (id) on delete cascade
);
create index hearts_message_id on private.hearts (message_id);
alter table private.hearts enable row level security;
revoke all on private.hearts from public, anon, authenticated;

-- Hearts from before the receipts could never be taken back, so counting starts again. There was one, from testing.
delete from private.daily_visitors where item like 'heart:%';
update private.messages set hearts = 0 where hearts > 0;

drop function public.heart_message(uuid);
drop function private.heart_message(uuid);

-- One heart per person per day for each message that is shown. Answers the receipt, or null when this heart was given already.
create function private.give_heart(message uuid) returns uuid
language plpgsql security definer set search_path = ''
as $$
declare
	visitor text;
	given uuid;
begin
	if not exists (select from private.messages where id = message and shown_at is not null) then
		return null;
	end if;
	visitor := private.visitor_today();
	if visitor is null or not private.first_today(visitor, 'heart:' || message) then
		return null;
	end if;
	insert into private.hearts (message_id) values (message) returning receipt into given;
	update private.messages set hearts = hearts + 1 where id = message;
	return given;
end
$$;

-- Each receipt takes back one heart, once. The same person can give it again right after.
create function private.take_heart(given uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare
	message uuid;
begin
	delete from private.hearts where receipt = given returning message_id into message;
	if message is null then
		return;
	end if;
	update private.messages set hearts = hearts - 1 where id = message;
	delete from private.daily_visitors where day = private.today() and visitor = private.visitor_today() and item = 'heart:' || message;
end
$$;

-- As before, with the hour. It is stored rounded, so it still cannot be matched with a visit.
create or replace function private.shown_messages() returns json
language sql stable security definer set search_path = ''
as $$
	select coalesce(json_agg(json_build_object(
		'id', id, 'sentAt', sent_at, 'kind', kind, 'body', body, 'alias', alias, 'reply', reply, 'hearts', hearts
	) order by shown_at desc), '[]')
	from (select * from private.messages where shown_at is not null order by shown_at desc limit 60) latest
$$;

create function public.give_heart(message uuid) returns uuid
language sql volatile security invoker set search_path = ''
as $$ select private.give_heart(message) $$;

create function public.take_heart(given uuid) returns void
language sql volatile security invoker set search_path = ''
as $$ select private.take_heart(given) $$;

revoke all on function private.give_heart(uuid), private.take_heart(uuid), public.give_heart(uuid), public.take_heart(uuid) from public, anon, authenticated;
grant execute on function private.give_heart(uuid), private.take_heart(uuid), public.give_heart(uuid), public.take_heart(uuid) to anon;

notify pgrst, 'reload schema';
