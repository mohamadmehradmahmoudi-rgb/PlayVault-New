-- Default, minimal player discovery for the messenger.
-- Only public profile fields are returned; email, phone and auth metadata are never exposed.
create or replace function public.pv2645_discover_players(p_limit integer default 12)
returns table(user_id uuid, display_name text, avatar text)
language sql
stable
security definer
set search_path = pg_catalog
as $function$
  with caller as (
    select auth.uid() as uid
  ),
  accounts as (
    select
      au.id as account_id,
      coalesce(
        nullif(btrim(vp.display_name), ''),
        nullif(btrim(au.raw_user_meta_data ->> 'display_name'), ''),
        nullif(btrim(au.raw_user_meta_data ->> 'username'), ''),
        nullif(btrim(p.display_name), ''),
        'بازیکن'
      ) as public_name,
      coalesce(nullif(vp.avatar, ''), '🎮') as public_avatar,
      au.created_at
    from auth.users au
    left join public.pv21_profiles vp on vp.user_id = au.id
    left join public.profiles p on p.id = au.id
  )
  select a.account_id, a.public_name, a.public_avatar
  from accounts a
  cross join caller c
  where c.uid is not null
    and private.pv_emergency_access_allowed()
    and a.account_id <> c.uid
  order by a.created_at desc, a.account_id
  limit greatest(1, least(coalesce(p_limit, 12), 20));
$function$;

revoke all on function public.pv2645_discover_players(integer) from public, anon;
grant execute on function public.pv2645_discover_players(integer) to authenticated;
