create function private.message_room() returns json
language plpgsql security definer set search_path = ''
as $$
declare
	person constant text := private.visitor_today();
	sent int;
	pictures int;
	messages text := 'open';
	images text := 'open';
begin
	select count(*) filter (where item like 'message:%'), count(*) filter (where item like 'image:%') into sent, pictures
	from private.daily_visitors where day = private.today() and visitor = person;
	if sent >= 5 then
		messages := 'limit';
	elsif (select count(*) from private.messages where sent_at >= now() - interval '1 day') >= 200 then
		messages := 'full';
	end if;
	if pictures >= 3 or (select count(*) filter (where is_guest) >= 20 or count(*) >= 30 from private.images where requested_at > now() - interval '1 day') then
		images := 'limit';
	elsif (select count(*) from private.images) >= 400 then
		images := 'full';
	end if;
	return json_build_object('messages', messages, 'images', images);
end
$$;

create function private.usage_report() returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	return json_build_object(
		'database', (select sum(pg_database_size(oid)) from pg_database),
		'messages', (select count(*) from private.messages where sent_at >= now() - interval '1 day'),
		'imagesToday', (select count(*) from private.images where requested_at > now() - interval '1 day'),
		'images', (select count(*) from private.images),
		'resources', (select count(*) from private.resources)
	);
end
$$;

create function public.message_room() returns json
language sql volatile security invoker set search_path = ''
as $$ select private.message_room() $$;

create function public.usage_report() returns json
language sql volatile security invoker set search_path = ''
as $$ select private.usage_report() $$;

revoke all on function private.message_room(), public.message_room(), private.usage_report(), public.usage_report() from public, anon, authenticated;
grant execute on function private.message_room(), public.message_room() to anon;
grant execute on function private.usage_report(), public.usage_report() to authenticated;

notify pgrst, 'reload schema';
