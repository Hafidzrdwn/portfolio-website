-- The owner can keep a message for later and sees which ones went to a story already. Both stay out of shown_messages(), visitors never learn them.
alter table private.messages
	add column saved_at timestamptz,
	add column shared_at timestamptz,
	drop constraint messages_reply_check,
	add constraint messages_reply_check check (char_length(reply) between 1 and 1200);

create or replace function private.inbox_messages() returns json
language plpgsql stable security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	return (
		select coalesce(json_agg(json_build_object(
			'id', id, 'sentAt', sent_at, 'kind', kind, 'body', body, 'alias', alias, 'read', is_read, 'reply', reply, 'shown', shown_at is not null, 'hearts', hearts,
			'saved', saved_at is not null, 'shared', shared_at is not null
		) order by sent_at desc, id), '[]')
		from (select * from private.messages order by sent_at desc, id limit 500) latest
	);
end
$$;

create function private.save_message(message uuid, saved boolean) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	update private.messages set saved_at = case when saved then coalesce(saved_at, now()) end where id = message;
	return found;
end
$$;

create function private.share_messages(shared uuid[]) returns boolean
language plpgsql security definer set search_path = ''
as $$
begin
	perform private.check_owner();
	update private.messages set shared_at = now() where id = any (shared);
	return found;
end
$$;

create function public.save_message(message uuid, saved boolean) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.save_message(message, saved) $$;

create function public.share_messages(shared uuid[]) returns boolean
language sql volatile security invoker set search_path = ''
as $$ select private.share_messages(shared) $$;

revoke all on function private.save_message(uuid, boolean), private.share_messages(uuid[]), public.save_message(uuid, boolean), public.share_messages(uuid[]) from public, anon, authenticated;
grant execute on function private.save_message(uuid, boolean), private.share_messages(uuid[]), public.save_message(uuid, boolean), public.share_messages(uuid[]) to authenticated;

notify pgrst, 'reload schema';
