-- Add a server-counted weekly quest: three distinct active days in one Tehran week.
create or replace function private.pv_next_xp_after_visit()
returns trigger language plpgsql security definer set search_path='' as $function$
declare v_streak integer:=0; v_day date:=new.visit_day; v_pro boolean:=false; v_week_start date; v_week_visits integer:=0;
begin
 perform private.pv_next_award_xp(new.user_id,'visit:'||new.visit_day::text,'حضور روزانه',10);
 while v_streak<365 and exists(select 1 from public.pv2633_daily_visits where user_id=new.user_id and visit_day=v_day-v_streak) loop v_streak:=v_streak+1; end loop;
 if v_streak>0 and v_streak%7=0 then
  perform private.pv_next_award_xp(new.user_id,'streak7:'||new.visit_day::text,'پاداش زنجیره هفت‌روزه',20);
  select exists(select 1 from public.pv21_subscriptions s where s.user_id=new.user_id and lower(s.plan)='pro' and lower(s.status) in ('active','trialing') and (s.ends_at is null or s.ends_at>now())) into v_pro;
  if v_pro then perform private.pv_next_award_xp(new.user_id,'pro_streak7:'||new.visit_day::text,'پاداش ویژه Pro',30); end if;
 end if;
 v_week_start:=date_trunc('week',new.visit_day::timestamp)::date;
 select count(*)::integer into v_week_visits from public.pv2633_daily_visits v where v.user_id=new.user_id and v.visit_day>=v_week_start and v.visit_day<=new.visit_day;
 if v_week_visits>=3 then perform private.pv_next_award_xp(new.user_id,'weekly_3_days:'||v_week_start::text,'چالش هفتگی سه روز فعالیت',15); end if;
 return new;
end;$function$;
revoke all on function private.pv_next_xp_after_visit() from public,anon,authenticated;
drop function if exists public.pv_next_mission_summary();
drop function if exists private.pv_next_mission_summary_core();
create function private.pv_next_mission_summary_core()
returns table(favorites_count bigint,reviews_count bigint,visits_count bigint,today_checked_in boolean,xp_total integer,streak_days integer,groups_count bigint,following_count bigint,is_pro boolean,weekly_visits_count integer)
language plpgsql security definer set search_path='' as $function$
declare v_uid uuid:=auth.uid(); v_today date:=(now() at time zone 'Asia/Tehran')::date; v_streak integer:=0; v_week_start date:=date_trunc('week',(now() at time zone 'Asia/Tehran')::date::timestamp)::date;
begin
 if v_uid is null then raise exception 'Authentication required'; end if;
 while v_streak<365 and exists(select 1 from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day=v_today-v_streak) loop v_streak:=v_streak+1; end loop;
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
  (select count(*)::integer from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day>=v_week_start and v.visit_day<=v_today);
end;$function$;
revoke all on function private.pv_next_mission_summary_core() from public,anon,authenticated;
grant usage on schema private to authenticated;
grant execute on function private.pv_next_mission_summary_core() to authenticated;
create function public.pv_next_mission_summary()
returns table(favorites_count bigint,reviews_count bigint,visits_count bigint,today_checked_in boolean,xp_total integer,streak_days integer,groups_count bigint,following_count bigint,is_pro boolean,weekly_visits_count integer)
language sql security invoker set search_path='' as $function$ select * from private.pv_next_mission_summary_core(); $function$;
revoke all on function public.pv_next_mission_summary() from public,anon;
grant execute on function public.pv_next_mission_summary() to authenticated;
notify pgrst,'reload schema';
