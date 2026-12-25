-- Tells the installed inbox that a message arrived. The database calls the site with a ticket that works once, and the site wakes the devices.
-- Neither the ticket nor the notification says anything about the message.
create extension if not exists pg_net with schema extensions;

-- An address is given out by the push service of the browser. Whoever knows it can only wake that device with the key of the site.
create table private.push_devices (
	endpoint text primary key check (char_length(endpoint) <= 1000 and endpoint ~ '^https://[a-z0-9-]+(\.[a-z0-9-]+)+/[!-~]+$'),
	added_at timestamptz not null default now()
);
create table private.push_tickets (
	id uuid primary key default gen_random_uuid(),
	made_at timestamptz not null default now()
);
alter table private.push_devices enable row level security;
alter table private.push_tickets enable row level security;
revoke all on private.push_devices, private.push_tickets from public, anon, authenticated;

create function private.announce_message() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
	ticket uuid;
begin
	if exists (select from private.push_devices) then
		delete from private.push_tickets where made_at < now() - interval '10 minutes';
		insert into private.push_tickets default values returning id into ticket;
		-- Sent after the commit, so the visitor never waits for it.
		perform net.http_post(url := 'https://hafidzrdwn.dev/api/push', body := jsonb_build_object('ticket', ticket), timeout_milliseconds := 20000);
	end if;
	return null;
exception when others then
	-- A message counts more than its notification.
	return null;
end
$$;
create trigger announce_message after insert on private.messages for each row execute function private.announce_message();

create function private.redeem_push(ticket uuid) returns text[]
language plpgsql security definer set search_path = ''
as $$
begin
	delete from private.push_tickets where id = ticket and made_at > now() - interval '10 minutes';
	if not found then
		return null;
	end if;
	return (select coalesce(array_agg(endpoint), '{}') from private.push_devices);
end
$$;

-- For the owner. A sixth device replaces the one that was away the longest.
create function private.add_push_device(device text) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	insert into private.push_devices (endpoint) values (device) on conflict (endpoint) do update set added_at = clock_timestamp();
	delete from private.push_devices where endpoint in (select endpoint from private.push_devices order by added_at desc offset 5);
	return true;
end
$$;

-- For the site when a device no longer exists, and for a device that is switched off. Knowing the address is the permission.
create function private.forget_push_devices(gone text[]) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	if cardinality(gone) > 5 then
		return false;
	end if;
	delete from private.push_devices where endpoint = any (gone);
	return found;
end
$$;

create function public.redeem_push(ticket uuid) returns text[]
language sql volatile security invoker set search_path = ''
as $$ select private.redeem_push(ticket) $$;

create function public.add_push_device(device text) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.add_push_device(device) $$;

create function public.forget_push_devices(gone text[]) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.forget_push_devices(gone) $$;

revoke all on function
	private.announce_message(), private.redeem_push(uuid), private.add_push_device(text), private.forget_push_devices(text[]),
	public.redeem_push(uuid), public.add_push_device(text), public.forget_push_devices(text[])
from public, anon, authenticated;
grant execute on function private.redeem_push(uuid), private.forget_push_devices(text[]), public.redeem_push(uuid), public.forget_push_devices(text[]) to anon;
grant execute on function private.add_push_device(text), public.add_push_device(text) to authenticated;

notify pgrst, 'reload schema';
