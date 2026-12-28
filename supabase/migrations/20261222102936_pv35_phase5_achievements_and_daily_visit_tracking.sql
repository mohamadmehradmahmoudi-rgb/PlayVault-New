-- PlayVault V30 phase 5: durable, server-derived user achievements and safe daily visit tracking.
create table if not exists public.pv35_user_achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_key text not null check (achievement_key in (
    'first_visit','first_favorite','collector_5_favorites','first_review','critic_3_reviews','regular_7_days'
  )),
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_key)
);

alter table public.pv35_user_achievements enable row level security;
revoke all on table public.pv35_user_achievements from anon, authenticated;
grant select on table public.pv35_user_achievements to authenticated;

drop policy if exists pv35_achievements_select_own on public.pv35_user_achievements;
create policy pv35_achievements_select_own
on public.pv35_user_achievements
for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists pv35_achievements_emergency_lock on public.pv35_user_achievements;
create policy pv35_achievements_emergency_lock
on public.pv35_user_achievements
as restrictive for all to anon, authenticated
using (private.pv_emergency_access_allowed())
with check (private.pv_emergency_access_allowed());

drop policy if exists pv35_achievements_emergency_owner_safe_mode on public.pv35_user_achievements;
create policy pv35_achievements_emergency_owner_safe_mode
on public.pv35_user_achievements
as restrictive for all to anon, authenticated
using (private.pv_emergency_access_allowed())
with check (private.pv_emergency_access_allowed());

create or replace function private.pv35_sync_user_achievements(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_favorites bigint;
  v_reviews bigint;
  v_visits bigint;
begin
  if p_user_id is null then
    raise exception 'User is required';
  end if;
  select count(*) into v_favorites from public.pv19_favorites where user_id = p_user_id;
  select count(*) into v_reviews from public.pv19_reviews where user_id = p_user_id;
  select count(*) into v_visits from public.pv2633_daily_visits where user_id = p_user_id;

  insert into public.pv35_user_achievements(user_id, achievement_key)
  select p_user_id, earned.key
  from (values
    ('first_visit', v_visits >= 1),
    ('first_favorite', v_favorites >= 1),
    ('collector_5_favorites', v_favorites >= 5),
    ('first_review', v_reviews >= 1),
    ('critic_3_reviews', v_reviews >= 3),
    ('regular_7_days', v_visits >= 7)
  ) as earned(key, qualifies)
  where earned.qualifies
  on conflict (user_id, achievement_key) do nothing;
end;
$function$;

revoke all on function private.pv35_sync_user_achievements(uuid) from public, anon, authenticated;

create or replace function private.pv35_sync_achievements_after_activity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
begin
  perform private.pv35_sync_user_achievements(new.user_id);
  return new;
end;
$function$;

revoke all on function private.pv35_sync_achievements_after_activity() from public, anon, authenticated;

drop trigger if exists pv35_achievements_after_favorite on public.pv19_favorites;
create trigger pv35_achievements_after_favorite
after insert on public.pv19_favorites
for each row execute function private.pv35_sync_achievements_after_activity();

drop trigger if exists pv35_achievements_after_review on public.pv19_reviews;
create trigger pv35_achievements_after_review
after insert or update of body, score on public.pv19_reviews
for each row execute function private.pv35_sync_achievements_after_activity();

drop trigger if exists pv35_achievements_after_visit on public.pv2633_daily_visits;
create trigger pv35_achievements_after_visit
after insert on public.pv2633_daily_visits
for each row execute function private.pv35_sync_achievements_after_activity();

-- Backfill achievements from existing, trusted activity records.
with activity as (
  select u.id as user_id,
         count(distinct f.game_id)::bigint as favorites_count,
         count(distinct r.game_id)::bigint as reviews_count,
         count(distinct v.visit_day)::bigint as visits_count
  from auth.users u
  left join public.pv19_favorites f on f.user_id = u.id
  left join public.pv19_reviews r on r.user_id = u.id
  left join public.pv2633_daily_visits v on v.user_id = u.id
  group by u.id
), earned as (
  select user_id, 'first_visit'::text as achievement_key from activity where visits_count >= 1
  union all select user_id, 'first_favorite' from activity where favorites_count >= 1
  union all select user_id, 'collector_5_favorites' from activity where favorites_count >= 5
  union all select user_id, 'first_review' from activity where reviews_count >= 1
  union all select user_id, 'critic_3_reviews' from activity where reviews_count >= 3
  union all select user_id, 'regular_7_days' from activity where visits_count >= 7
)
insert into public.pv35_user_achievements(user_id, achievement_key)
select user_id, achievement_key from earned
on conflict (user_id, achievement_key) do nothing;

-- Keep the public RPC as an invoker wrapper; privileged writes remain in the unexposed private schema.
create or replace function private.pv2633_record_daily_visit_core()
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_day date := (now() at time zone 'Asia/Tehran')::date;
  v_added boolean := false;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;
  if not private.pv_emergency_access_allowed() then
    raise exception 'Daily visit tracking is paused by emergency safe mode';
  end if;
  insert into public.pv2633_daily_visits(user_id, visit_day)
  values (v_uid, v_day)
  on conflict (user_id, visit_day) do nothing;
  v_added := found;
  return v_added;
end;
$function$;

revoke all on function private.pv2633_record_daily_visit_core() from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.pv2633_record_daily_visit_core() to authenticated;

create or replace function public.pv2633_record_daily_visit()
returns boolean
language sql
security invoker
set search_path = ''
as $function$
  select private.pv2633_record_daily_visit_core();
$function$;

revoke all on function public.pv2633_record_daily_visit() from public, anon;
grant execute on function public.pv2633_record_daily_visit() to authenticated;
