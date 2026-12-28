-- Add live counters for the group-joining and daily community-message quests.
drop function if exists public.pv_next_mission_summary();
drop function if exists private.pv_next_mission_summary_core();
create function private.pv_next_mission_summary_core()
returns table(
 favorites_count bigint,
 reviews_count bigint,
 visits_count bigint,
 today_checked_in boolean,
 xp_total integer,
 streak_days integer,
 groups_count bigint,
 following_count bigint,
 is_pro boolean,
 weekly_visits_count integer,
 group_memberships_count bigint,
 community_messages_today_count bigint
)
language plpgsql security definer set search_path='' as $function$
declare
 v_uid uuid:=auth.uid();
 v_today date:=(now() at time zone 'Asia/Tehran')::date;
 v_streak integer:=0;
 v_week_start date:=date_trunc('week',(now() at time zone 'Asia/Tehran')::date::timestamp)::date;
begin
 if v_uid is null then raise exception 'Authentication required'; end if;
 while v_streak<365 and exists(select 1 from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day=v_today-v_streak) loop
  v_streak:=v_streak+1;
 end loop;
 return query select
  (select count(*)::bigint from public.pv19_favorites f where f.user_id=v_uid),
  (select count(*)::bigint from public.pv19_reviews r where r.user_id=v_uid),
  (select count(*)::bigint from public.pv2633_daily_visits v where v.user_id=v_uid),
  exists(select 1 from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day=v_today),
  (select coalesce(sum(e.xp_awarded),0)::integer from public.pv_next_xp_events e where e.user_id=v_uid),
  v_streak,
  (select count(*)::bigint from public.pv_next_community_rooms r where r.created_by=v_uid and r.room_type='group'),
  (select count(*)::bigint from public.pv_next_follows f where f.follower_id=v_uid),
  exists(select 1 from public.pv21_subscriptions s where s.user_id=v_uid and lower(s.plan)='pro' and lower(s.status) in ('active','trialing') and (s.ends_at is null or s.ends_at>now())),
  (select count(*)::integer from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day>=v_week_start and v.visit_day<=v_today),
  (select count(*)::bigint from public.pv_next_room_members m where m.user_id=v_uid),
  (select count(*)::bigint from public.pv_next_room_messages m where m.user_id=v_uid and (m.created_at at time zone 'Asia/Tehran')::date=v_today);
end;$function$;
revoke all on function private.pv_next_mission_summary_core() from public,anon,authenticated;
grant usage on schema private to authenticated;
grant execute on function private.pv_next_mission_summary_core() to authenticated;
create function public.pv_next_mission_summary()
returns table(
 favorites_count bigint,reviews_count bigint,visits_count bigint,today_checked_in boolean,
 xp_total integer,streak_days integer,groups_count bigint,following_count bigint,is_pro boolean,
 weekly_visits_count integer,group_memberships_count bigint,community_messages_today_count bigint
)
language sql security invoker set search_path='' as $function$
 select * from private.pv_next_mission_summary_core();
$function$;
revoke all on function public.pv_next_mission_summary() from public,anon;
grant execute on function public.pv_next_mission_summary() to authenticated;
notify pgrst,'reload schema';
