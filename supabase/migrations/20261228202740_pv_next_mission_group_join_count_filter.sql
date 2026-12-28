-- Count only player-created group rooms for the "join five groups" quest.
create or replace function private.pv_next_mission_summary_core()
returns table(favorites_count bigint,reviews_count bigint,visits_count bigint,today_checked_in boolean,xp_total integer,streak_days integer,groups_count bigint,following_count bigint,is_pro boolean,weekly_visits_count integer,group_memberships_count bigint,community_messages_today_count bigint)
language plpgsql security definer set search_path='' as $function$
declare
 v_uid uuid:=auth.uid(); v_today date:=(now() at time zone 'Asia/Tehran')::date;
 v_streak integer:=0; v_streak_start date;
 v_week_start date:=date_trunc('week',(now() at time zone 'Asia/Tehran')::date::timestamp)::date;
begin
 if v_uid is null then raise exception 'Authentication required'; end if;
 v_streak_start:=case when exists(select 1 from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day=v_today) then v_today else v_today-1 end;
 while v_streak<365 and exists(select 1 from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day=v_streak_start-v_streak) loop v_streak:=v_streak+1; end loop;
 return query select
  (select count(*)::bigint from public.pv19_favorites f where f.user_id=v_uid),
  (select count(*)::bigint from public.pv19_reviews r where r.user_id=v_uid),
  (select count(*)::bigint from public.pv2633_daily_visits v where v.user_id=v_uid),
  exists(select 1 from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day=v_today),
  (select least(10000,coalesce(sum(e.xp_awarded),0))::integer from public.pv_next_xp_events e where e.user_id=v_uid),
  v_streak,
  (select count(*)::bigint from public.pv_next_community_rooms r where r.created_by=v_uid and r.room_type='group'),
  (select count(*)::bigint from public.pv_next_follows f where f.follower_id=v_uid),
  exists(select 1 from public.pv21_subscriptions s where s.user_id=v_uid and lower(s.plan)='pro' and lower(s.status) in ('active','trialing') and (s.ends_at is null or s.ends_at>now())),
  (select count(*)::integer from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day>=v_week_start and v.visit_day<=v_today),
  (select count(*)::bigint from public.pv_next_room_members m join public.pv_next_community_rooms r on r.id=m.room_id where m.user_id=v_uid and r.room_type='group'),
  (select count(*)::bigint from public.pv_next_room_messages m where m.user_id=v_uid and (m.created_at at time zone 'Asia/Tehran')::date=v_today);
end;$function$;
notify pgrst,'reload schema';
