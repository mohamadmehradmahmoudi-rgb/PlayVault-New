-- PlayVault XP progression v1: server-owned XP ledger, 10k lifetime cap, streak rewards, and group gate.
create table if not exists public.pv_next_xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  event_key text not null,
  reason text not null,
  xp_awarded integer not null check (xp_awarded between 0 and 10000),
  created_at timestamptz not null default now(),
  unique(user_id,event_key)
);
create index if not exists pv_next_xp_events_user_created_idx on public.pv_next_xp_events(user_id,created_at desc);
alter table public.pv_next_xp_events enable row level security;
revoke all on table public.pv_next_xp_events from public,anon,authenticated;
grant select on table public.pv_next_xp_events to authenticated;
drop policy if exists pv_next_xp_events_select_own on public.pv_next_xp_events;
create policy pv_next_xp_events_select_own on public.pv_next_xp_events for select to authenticated using ((select auth.uid())=user_id);
drop policy if exists pv_next_xp_events_emergency_lock on public.pv_next_xp_events;
create policy pv_next_xp_events_emergency_lock on public.pv_next_xp_events as restrictive for all to anon,authenticated using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed());

create or replace function private.pv_next_award_xp(p_user_id uuid,p_event_key text,p_reason text,p_amount integer)
returns integer language plpgsql security definer set search_path='' as $function$
declare v_total integer; v_award integer;
begin
 if p_user_id is null or p_event_key is null or p_amount<=0 then return 0; end if;
 if not private.pv_emergency_access_allowed() then return 0; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_user_id::text,0));
 if exists(select 1 from public.pv_next_xp_events where user_id=p_user_id and event_key=p_event_key) then return 0; end if;
 select coalesce(sum(xp_awarded),0)::integer into v_total from public.pv_next_xp_events where user_id=p_user_id;
 v_award:=greatest(0,least(p_amount,10000-v_total));
 insert into public.pv_next_xp_events(user_id,event_key,reason,xp_awarded)
 values(p_user_id,p_event_key,left(coalesce(p_reason,'فعالیت PlayVault'),120),v_award);
 return v_award;
end;$function$;
revoke all on function private.pv_next_award_xp(uuid,text,text,integer) from public,anon,authenticated;

create or replace function private.pv_next_xp_after_favorite()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 perform private.pv_next_award_xp(new.user_id,'favorite:'||new.game_id::text,'ذخیره بازی',10);
 return new;
end;$function$;
revoke all on function private.pv_next_xp_after_favorite() from public,anon,authenticated;
drop trigger if exists pv_next_xp_favorite_insert on public.pv19_favorites;
create trigger pv_next_xp_favorite_insert after insert on public.pv19_favorites for each row execute function private.pv_next_xp_after_favorite();

create or replace function private.pv_next_xp_after_review()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 perform private.pv_next_award_xp(new.user_id,'review:'||new.game_id::text,'ثبت نقد بازی',25);
 return new;
end;$function$;
revoke all on function private.pv_next_xp_after_review() from public,anon,authenticated;
drop trigger if exists pv_next_xp_review_insert on public.pv19_reviews;
create trigger pv_next_xp_review_insert after insert on public.pv19_reviews for each row execute function private.pv_next_xp_after_review();

create or replace function private.pv_next_xp_after_visit()
returns trigger language plpgsql security definer set search_path='' as $function$
declare v_streak integer:=0; v_day date:=new.visit_day; v_pro boolean:=false;
begin
 perform private.pv_next_award_xp(new.user_id,'visit:'||new.visit_day::text,'حضور روزانه',10);
 while v_streak<365 and exists(select 1 from public.pv2633_daily_visits where user_id=new.user_id and visit_day=v_day-v_streak) loop
   v_streak:=v_streak+1;
 end loop;
 if v_streak>0 and v_streak%7=0 then
   perform private.pv_next_award_xp(new.user_id,'streak7:'||new.visit_day::text,'پاداش زنجیره هفت‌روزه',20);
   select exists(select 1 from public.pv21_subscriptions s where s.user_id=new.user_id and lower(s.plan)='pro' and lower(s.status) in ('active','trialing') and (s.ends_at is null or s.ends_at>now())) into v_pro;
   if v_pro then perform private.pv_next_award_xp(new.user_id,'pro_streak7:'||new.visit_day::text,'پاداش ویژه Pro',30); end if;
 end if;
 return new;
end;$function$;
revoke all on function private.pv_next_xp_after_visit() from public,anon,authenticated;
drop trigger if exists pv_next_xp_visit_insert on public.pv2633_daily_visits;
create trigger pv_next_xp_visit_insert after insert on public.pv2633_daily_visits for each row execute function private.pv_next_xp_after_visit();

-- Replace the previous four-column summary with a scoped summary that includes XP and progression.
drop function if exists public.pv_next_mission_summary();
drop function if exists private.pv_next_mission_summary_core();
create function private.pv_next_mission_summary_core()
returns table(favorites_count bigint,reviews_count bigint,visits_count bigint,today_checked_in boolean,xp_total integer,streak_days integer,groups_count bigint,following_count bigint,is_pro boolean)
language plpgsql security definer set search_path='' as $function$
declare v_uid uuid:=auth.uid(); v_today date:=(now() at time zone 'Asia/Tehran')::date; v_streak integer:=0;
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
  exists(select 1 from public.pv21_subscriptions s where s.user_id=v_uid and lower(s.plan)='pro' and lower(s.status) in ('active','trialing') and (s.ends_at is null or s.ends_at>now()));
end;$function$;
revoke all on function private.pv_next_mission_summary_core() from public,anon,authenticated;
grant usage on schema private to authenticated;
grant execute on function private.pv_next_mission_summary_core() to authenticated;
create function public.pv_next_mission_summary()
returns table(favorites_count bigint,reviews_count bigint,visits_count bigint,today_checked_in boolean,xp_total integer,streak_days integer,groups_count bigint,following_count bigint,is_pro boolean)
language sql security invoker set search_path='' as $function$
 select * from private.pv_next_mission_summary_core();
$function$;
revoke all on function public.pv_next_mission_summary() from public,anon;
grant execute on function public.pv_next_mission_summary() to authenticated;

-- One trusted server-side path for group creation; the direct INSERT path is closed.
drop policy if exists pv_next_rooms_create_own_group on public.pv_next_community_rooms;
revoke insert on table public.pv_next_community_rooms from public,anon,authenticated;
create or replace function private.pv_next_create_group_core(p_title text,p_description text)
returns uuid language plpgsql security definer set search_path='' as $function$
declare v_uid uuid:=auth.uid(); v_xp integer; v_room_id uuid;
begin
 if v_uid is null then raise exception 'Authentication required'; end if;
 if not private.pv_emergency_access_allowed() then raise exception 'ساخت گروه موقتاً غیرفعال است.'; end if;
 if length(trim(coalesce(p_title,'')))<2 or length(trim(p_title))>50 then raise exception 'نام گروه باید بین ۲ تا ۵۰ نویسه باشد.'; end if;
 if length(coalesce(p_description,''))>300 then raise exception 'توضیحات گروه حداکثر ۳۰۰ نویسه است.'; end if;
 select coalesce(sum(xp_awarded),0)::integer into v_xp from public.pv_next_xp_events where user_id=v_uid;
 if v_xp<100 then raise exception 'برای ساخت گروه حداقل ۱۰۰ XP لازم است؛ امتیازت را افزایش بده.'; end if;
 insert into public.pv_next_community_rooms(slug,title,description,room_type,created_by)
 values('group-'||substr(v_uid::text,1,8)||'-'||replace(gen_random_uuid()::text,'-',''),trim(p_title),nullif(trim(coalesce(p_description,'')),''),'group',v_uid)
 returning id into v_room_id;
 insert into public.pv_next_room_members(room_id,user_id) values(v_room_id,v_uid) on conflict(room_id,user_id) do nothing;
 perform private.pv_next_award_xp(v_uid,'group_created:'||v_room_id::text,'ساخت گروه',25);
 return v_room_id;
end;$function$;
revoke all on function private.pv_next_create_group_core(text,text) from public,anon,authenticated;
grant execute on function private.pv_next_create_group_core(text,text) to authenticated;
create or replace function public.pv_next_create_group(p_title text,p_description text default '')
returns uuid language sql security invoker set search_path='' as $function$
 select private.pv_next_create_group_core(p_title,p_description);
$function$;
revoke all on function public.pv_next_create_group(text,text) from public,anon;
grant execute on function public.pv_next_create_group(text,text) to authenticated;

-- Historical activity is imported once, bounded by the same lifetime cap.
do $function$
declare r record;
begin
 for r in select user_id,game_id from public.pv19_favorites loop
  perform private.pv_next_award_xp(r.user_id,'favorite:'||r.game_id::text,'ذخیره بازی',10);
 end loop;
 for r in select user_id,game_id from public.pv19_reviews loop
  perform private.pv_next_award_xp(r.user_id,'review:'||r.game_id::text,'ثبت نقد بازی',25);
 end loop;
 for r in select user_id,visit_day from public.pv2633_daily_visits loop
  perform private.pv_next_award_xp(r.user_id,'visit:'||r.visit_day::text,'حضور روزانه',10);
 end loop;
end;$function$;
notify pgrst,'reload schema';
