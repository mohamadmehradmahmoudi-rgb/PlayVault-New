-- Expanded XP quests, Pro weekly challenge, streak milestones, and group tier limits.
create or replace function private.pv_next_xp_after_visit()
returns trigger language plpgsql security definer set search_path='' as $function$
declare v_streak integer:=0; v_day date:=new.visit_day; v_pro boolean:=false; v_week_start date; v_week_visits integer:=0;
begin
 perform private.pv_next_award_xp(new.user_id,'visit:'||new.visit_day::text,'حضور روزانه',10);
 while v_streak<365 and exists(select 1 from public.pv2633_daily_visits where user_id=new.user_id and visit_day=v_day-v_streak) loop v_streak:=v_streak+1; end loop;
 select exists(select 1 from public.pv21_subscriptions s where s.user_id=new.user_id and lower(s.plan)='pro' and lower(s.status) in ('active','trialing') and (s.ends_at is null or s.ends_at>now())) into v_pro;
 if v_streak>0 and v_streak%7=0 then perform private.pv_next_award_xp(new.user_id,'streak7:'||new.visit_day::text,'پاداش زنجیره هفت‌روزه',20); if v_pro then perform private.pv_next_award_xp(new.user_id,'pro_streak7:'||new.visit_day::text,'پاداش ویژه Pro برای زنجیره هفت‌روزه',30); end if; end if;
 if v_streak>0 and v_streak%30=0 then perform private.pv_next_award_xp(new.user_id,'streak30:'||v_streak::text,'دستاورد زنجیره سی‌روزه',100); if v_pro then perform private.pv_next_award_xp(new.user_id,'pro_streak30:'||v_streak::text,'پاداش Pro برای زنجیره سی‌روزه',50); end if; end if;
 if v_streak>0 and v_streak%100=0 then perform private.pv_next_award_xp(new.user_id,'streak100:'||v_streak::text,'دستاورد زنجیره صدروزه',300); end if;
 v_week_start:=date_trunc('week',new.visit_day::timestamp)::date;
 select count(*)::integer into v_week_visits from public.pv2633_daily_visits v where v.user_id=new.user_id and v.visit_day>=v_week_start and v.visit_day<=new.visit_day;
 if v_week_visits>=3 then perform private.pv_next_award_xp(new.user_id,'weekly_3_days:'||v_week_start::text,'چالش هفتگی سه روز فعالیت',15); end if;
 if v_pro and v_week_visits>=5 then perform private.pv_next_award_xp(new.user_id,'pro_weekly_5_days:'||v_week_start::text,'چالش هفتگی اختصاصی Pro پنج روز فعالیت',35); end if;
 return new;
end;$function$;
revoke all on function private.pv_next_xp_after_visit() from public,anon,authenticated;
create or replace function private.pv_next_xp_after_favorite()
returns trigger language plpgsql security definer set search_path='' as $function$
declare v_count integer; begin perform private.pv_next_award_xp(new.user_id,'favorite:'||new.game_id::text,'ذخیره بازی',10); select count(*)::integer into v_count from public.pv19_favorites where user_id=new.user_id; if v_count>=10 then perform private.pv_next_award_xp(new.user_id,'milestone:favorites:10','مجموعه‌دار ده‌بازی',50); end if; return new; end;$function$;
revoke all on function private.pv_next_xp_after_favorite() from public,anon,authenticated;
create or replace function private.pv_next_xp_after_review()
returns trigger language plpgsql security definer set search_path='' as $function$
declare v_count integer; begin perform private.pv_next_award_xp(new.user_id,'review:'||new.game_id::text,'ثبت نقد بازی',25); select count(*)::integer into v_count from public.pv19_reviews where user_id=new.user_id; if v_count>=10 then perform private.pv_next_award_xp(new.user_id,'milestone:reviews:10','منتقد ده‌بازی',75); end if; return new; end;$function$;
revoke all on function private.pv_next_xp_after_review() from public,anon,authenticated;
create or replace function private.pv_next_xp_after_follow()
returns trigger language plpgsql security definer set search_path='' as $function$
declare v_count integer; begin perform private.pv_next_award_xp(new.follower_id,'follow:'||new.followed_id::text,'دنبال‌کردن بازیکن',5); select count(*)::integer into v_count from public.pv_next_follows where follower_id=new.follower_id; if v_count>=5 then perform private.pv_next_award_xp(new.follower_id,'milestone:follows:5','پنج ارتباط اجتماعی',30); end if; return new; end;$function$;
revoke all on function private.pv_next_xp_after_follow() from public,anon,authenticated;
create or replace function private.pv_next_xp_after_group_join()
returns trigger language plpgsql security definer set search_path='' as $function$
declare v_count integer; begin perform private.pv_next_award_xp(new.user_id,'group_join:'||new.room_id::text,'پیوستن به گروه',10); select count(*)::integer into v_count from public.pv_next_room_members m join public.pv_next_community_rooms r on r.id=m.room_id where m.user_id=new.user_id and r.room_type='group'; if v_count>=5 then perform private.pv_next_award_xp(new.user_id,'milestone:group_joins:5','هم‌تیمی پنج گروه',50); end if; return new; end;$function$;
revoke all on function private.pv_next_xp_after_group_join() from public,anon,authenticated;
create or replace function private.pv_next_create_group_core(p_title text,p_description text)
returns uuid language plpgsql security definer set search_path='' as $function$
declare v_uid uuid:=auth.uid(); v_xp integer; v_room_id uuid; v_is_pro boolean:=false; v_owned_groups integer:=0; v_limit integer:=1;
begin
 if v_uid is null then raise exception 'Authentication required'; end if;
 if not private.pv_emergency_access_allowed() then raise exception 'ساخت گروه موقتاً غیرفعال است.'; end if;
 if length(trim(coalesce(p_title,'')))<2 or length(trim(p_title))>50 then raise exception 'نام گروه باید بین ۲ تا ۵۰ نویسه باشد.'; end if;
 if length(coalesce(p_description,''))>300 then raise exception 'توضیحات گروه حداکثر ۳۰۰ نویسه است.'; end if;
 select exists(select 1 from public.pv21_subscriptions s where s.user_id=v_uid and lower(s.plan)='pro' and lower(s.status) in ('active','trialing') and (s.ends_at is null or s.ends_at>now())) into v_is_pro;
 if v_is_pro then v_limit:=5; end if;
 select count(*)::integer into v_owned_groups from public.pv_next_community_rooms where created_by=v_uid and room_type='group';
 if v_owned_groups>=v_limit then if v_is_pro then raise exception 'سقف پنج گروه Pro تکمیل شده است.'; else raise exception 'حساب عادی می‌تواند یک گروه بسازد؛ برای گروه‌های بیشتر عضویت Pro لازم است.'; end if; end if;
 select coalesce(sum(xp_awarded),0)::integer into v_xp from public.pv_next_xp_events where user_id=v_uid;
 if v_xp<100 then raise exception 'برای ساخت گروه حداقل ۱۰۰ XP لازم است؛ امتیازت را افزایش بده.'; end if;
 insert into public.pv_next_community_rooms(slug,title,description,room_type,created_by) values('group-'||substr(v_uid::text,1,8)||'-'||replace(gen_random_uuid()::text,'-',''),trim(p_title),nullif(trim(coalesce(p_description,'')),''),'group',v_uid) returning id into v_room_id;
 insert into public.pv_next_room_members(room_id,user_id) values(v_room_id,v_uid) on conflict(room_id,user_id) do nothing;
 perform private.pv_next_award_xp(v_uid,'group_created:'||v_room_id::text,'ساخت گروه',25); return v_room_id;
end;$function$;
revoke all on function private.pv_next_create_group_core(text,text) from public,anon,authenticated;
grant execute on function private.pv_next_create_group_core(text,text) to authenticated;
drop function if exists public.pv_next_mission_summary();
drop function if exists private.pv_next_mission_summary_core();
create function private.pv_next_mission_summary_core()
returns table(favorites_count bigint,reviews_count bigint,visits_count bigint,today_checked_in boolean,xp_total integer,streak_days integer,groups_count bigint,following_count bigint,is_pro boolean,weekly_visits_count integer,group_memberships_count bigint,community_messages_today_count bigint)
language plpgsql security definer set search_path='' as $function$
declare v_uid uuid:=auth.uid(); v_today date:=(now() at time zone 'Asia/Tehran')::date; v_streak integer:=0; v_streak_start date; v_week_start date:=date_trunc('week',(now() at time zone 'Asia/Tehran')::date::timestamp)::date;
begin
 if v_uid is null then raise exception 'Authentication required'; end if;
 v_streak_start:=case when exists(select 1 from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day=v_today) then v_today else v_today-1 end;
 while v_streak<365 and exists(select 1 from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day=v_streak_start-v_streak) loop v_streak:=v_streak+1; end loop;
 return query select (select count(*)::bigint from public.pv19_favorites f where f.user_id=v_uid),(select count(*)::bigint from public.pv19_reviews r where r.user_id=v_uid),(select count(*)::bigint from public.pv2633_daily_visits v where v.user_id=v_uid),exists(select 1 from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day=v_today),(select least(10000,coalesce(sum(e.xp_awarded),0))::integer from public.pv_next_xp_events e where e.user_id=v_uid),v_streak,(select count(*)::bigint from public.pv_next_community_rooms r where r.created_by=v_uid and r.room_type='group'),(select count(*)::bigint from public.pv_next_follows f where f.follower_id=v_uid),exists(select 1 from public.pv21_subscriptions s where s.user_id=v_uid and lower(s.plan)='pro' and lower(s.status) in ('active','trialing') and (s.ends_at is null or s.ends_at>now())),(select count(*)::integer from public.pv2633_daily_visits v where v.user_id=v_uid and v.visit_day>=v_week_start and v.visit_day<=v_today),(select count(*)::bigint from public.pv_next_room_members m where m.user_id=v_uid),(select count(*)::bigint from public.pv_next_room_messages m where m.user_id=v_uid and (m.created_at at time zone 'Asia/Tehran')::date=v_today);
end;$function$;
revoke all on function private.pv_next_mission_summary_core() from public,anon,authenticated;
grant usage on schema private to authenticated;
grant execute on function private.pv_next_mission_summary_core() to authenticated;
create function public.pv_next_mission_summary()
returns table(favorites_count bigint,reviews_count bigint,visits_count bigint,today_checked_in boolean,xp_total integer,streak_days integer,groups_count bigint,following_count bigint,is_pro boolean,weekly_visits_count integer,group_memberships_count bigint,community_messages_today_count bigint)
language sql security invoker set search_path='' as $function$ select * from private.pv_next_mission_summary_core(); $function$;
revoke all on function public.pv_next_mission_summary() from public,anon;
grant execute on function public.pv_next_mission_summary() to authenticated;
notify pgrst,'reload schema';