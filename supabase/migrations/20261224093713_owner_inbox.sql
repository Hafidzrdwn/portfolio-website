-- The owner's inbox. Signing in is not enough: every function first checks that the session belongs to the owner's GitHub account.
-- 81140870 is the public id of github.com/Hafidzrdwn. Names and emails can be changed or copied, this number cannot.
create function private.check_owner() returns void
language plpgsql stable security definer set search_path = ''
as $$
begin
	if not exists (
		select from auth.identities identity
		-- The session has to exist still, so signing out locks the inbox at once instead of when the token expires.
		join auth.sessions session on session.user_id = identity.user_id
		where identity.user_id = (select auth.uid())
			and identity.provider = 'github'
			and identity.provider_id = '81140870'
			and session.id = ((select auth.jwt()) ->> 'session_id')::uuid
	) then
		raise exception 'Only the owner can open the inbox' using errcode = '42501';
	end if;
end
$$;

create function private.inbox_messages() returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	return (
		select coalesce(json_agg(json_build_object(
			'id', id, 'sentAt', sent_at, 'kind', kind, 'body', body, 'alias', alias, 'read', is_read, 'reply', reply, 'shown', shown_at is not null, 'hearts', hearts
		) order by sent_at desc, id), '[]')
		from (select * from private.messages order by sent_at desc, id limit 500) latest
	);
end
$$;

create function private.read_message(message uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	update private.messages set is_read = true where id = message;
	return found;
end
$$;

-- Saves the reply and whether the site shows the message. An empty reply removes it.
create function private.answer_message(message uuid, answer text, shown boolean) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	update private.messages
	set reply = nullif(private.clean_text(answer), ''), shown_at = case when shown then coalesce(shown_at, now()) end, is_read = true
	where id = message;
	return found;
end
$$;

create function private.delete_message(message uuid) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	delete from private.messages where id = message;
	return found;
end
$$;

create function public.inbox_messages() returns json
language sql stable security invoker set search_path = ''
as $$ select private.inbox_messages() $$;

create function public.read_message(message uuid) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.read_message(message) $$;

create function public.answer_message(message uuid, answer text, shown boolean) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.answer_message(message, answer, shown) $$;

create function public.delete_message(message uuid) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.delete_message(message) $$;

revoke all on function private.check_owner(), private.inbox_messages(), private.read_message(uuid), private.answer_message(uuid, text, boolean), private.delete_message(uuid) from public, anon, authenticated;
revoke all on function public.inbox_messages(), public.read_message(uuid), public.answer_message(uuid, text, boolean), public.delete_message(uuid) from public, anon, authenticated;

grant usage on schema private to authenticated;
grant execute on function private.inbox_messages(), private.read_message(uuid), private.answer_message(uuid, text, boolean), private.delete_message(uuid) to authenticated;
grant execute on function public.inbox_messages(), public.read_message(uuid), public.answer_message(uuid, text, boolean), public.delete_message(uuid) to authenticated;
