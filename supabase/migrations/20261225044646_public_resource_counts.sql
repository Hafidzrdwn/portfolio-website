-- Visitors see how often a resource was read and liked, in the list and on its page.
create or replace function private.shown_resources(lang text) returns json
language sql stable security definer set search_path = ''
as $$
	select coalesce(json_agg(json_build_object(
		'slug', slug, 'title', texts #>> array[lang, 'title'], 'summary', texts #>> array[lang, 'summary'], 'tags', tags, 'sharedAt', published_at, 'updatedAt', updated_at,
		'hearts', hearts, 'reads', reads
	) order by published_at desc, id), '[]')
	from private.resources where status = 'public' and lang in ('en', 'id')
$$;

-- Null for a resource nobody may read. A person counts once a day, and is part of the number they see.
create function private.open_resource(slug text, counts boolean) returns json
language plpgsql security definer set search_path = ''
as $$
declare
	opened private.resources;
	visitor text;
begin
	select * into opened from private.resources stored where stored.slug = open_resource.slug and status <> 'draft';
	if opened.id is null then
		return null;
	end if;
	if counts then
		visitor := private.visitor_today();
		if visitor is not null and private.first_today(visitor, 'read:' || opened.id) then
			update private.resources set reads = reads + 1 where id = opened.id returning * into opened;
		end if;
	end if;
	return json_build_object('hearts', opened.hearts, 'reads', opened.reads);
end
$$;

create function public.open_resource(slug text, counts boolean) returns json
language sql volatile security invoker set search_path = ''
as $$ select private.open_resource(slug, counts) $$;

-- Only for pages from before this change that are still open.
create or replace function public.read_resource(slug text, counts boolean) returns int
language sql volatile security invoker set search_path = ''
as $$ select (private.open_resource(slug, counts) ->> 'hearts')::int $$;
drop function private.read_resource(text, boolean);

revoke all on function private.open_resource(text, boolean), public.open_resource(text, boolean) from public, anon, authenticated;
grant execute on function private.open_resource(text, boolean), public.open_resource(text, boolean) to anon;

notify pgrst, 'reload schema';
