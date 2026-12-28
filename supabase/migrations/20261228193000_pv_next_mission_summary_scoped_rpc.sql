-- Scoped mission summary endpoint used by the gamer profile and mission views.
-- The private SECURITY DEFINER core requires auth.uid() and returns only that user's aggregates.
create or replace function private.pv_next_mission_summary_core()
returns table (
  favorites_count bigint,
  reviews_count bigint,
  visits_count bigint,
  today_checked_in boolean
)
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_uid uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Tehran')::date;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  return query
  select
    (select count(*)::bigint from public.pv19_favorites f where f.user_id = v_uid),
    (select count(*)::bigint from public.pv19_reviews r where r.user_id = v_uid),
    (select count(*)::bigint from public.pv2633_daily_visits v where v.user_id = v_uid),
    exists (
      select 1 from public.pv2633_daily_visits v
      where v.user_id = v_uid and v.visit_day = v_today
    );
end;
$function$;

revoke all on function private.pv_next_mission_summary_core() from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.pv_next_mission_summary_core() to authenticated;

create or replace function public.pv_next_mission_summary()
returns table (
  favorites_count bigint,
  reviews_count bigint,
  visits_count bigint,
  today_checked_in boolean
)
language sql
security invoker
set search_path = ''
as $function$
  select * from private.pv_next_mission_summary_core();
$function$;

revoke all on function public.pv_next_mission_summary() from public, anon;
grant execute on function public.pv_next_mission_summary() to authenticated;