-- Expanded social, group, streak, and Pro achievement badges.
create or replace function private.pv35_sync_user_achievements(p_user_id uuid)
returns void language plpgsql security definer set search_path='' as $function$
declare
 v_favorites bigint; v_reviews bigint; v_visits bigint; v_streak integer:=0;
 v_today date:=(now() at time zone 'Asia/Tehran')::date; v_streak_start date;
 v_follows bigint; v_groups_joined bigint; v_owned_groups bigint; v_messages_today bigint;
 v_week_start date:=date_trunc('week',(now() at time zone 'Asia/Tehran')::date::timestamp)::date;
 v_week_visits bigint; v_pro boolean:=false;
begin
 if p_user_id is null then raise exception 'User is required'; end if;
 select count(*) into v_favorites from public.pv19_favorites where user_id=p_user_id;
 select count(*) into v_reviews from public.pv19_reviews where user_id=p_user_id;
 select count(*) into v_visits from public.pv2633_daily_visits where user_id=p_user_id;
 select count(*) into v_follows from public.pv_next_follows where follower_id=p_user_id;
 select count(*) into v_groups_joined from public.pv_next_room_members m join public.pv_next_community_rooms r on r.id=m.room_id where m.user_id=p_user_id and r.room_type='group';
 select count(*) into v_owned_groups from public.pv_next_community_rooms where created_by=p_user_id and room_type='group';
 select count(*) into v_messages_today from public.pv_next_room_messages where user_id=p_user_id and (created_at at time zone 'Asia/Tehran')::date=v_today;
 select count(*) into v_week_visits from public.pv2633_daily_visits where user_id=p_user_id and visit_day>=v_week_start and visit_day<=v_today;
 select exists(select 1 from public.pv21_subscriptions s where s.user_id=p_user_id and lower(s.plan)='pro' and lower(s.status) in ('active','trialing') and (s.ends_at is null or s.ends_at>now())) into v_pro;
 v_streak_start:=case when exists(select 1 from public.pv2633_daily_visits where user_id=p_user_id and visit_day=v_today) then v_today else v_today-1 end;
 while v_streak<365 and exists(select 1 from public.pv2633_daily_visits where user_id=p_user_id and visit_day=v_streak_start-v_streak) loop v_streak:=v_streak+1; end loop;
 insert into public.pv35_user_achievements(user_id,achievement_key)
 select p_user_id,earned.key from (values
  ('first_visit',v_visits>=1),('first_favorite',v_favorites>=1),('collector_5_favorites',v_favorites>=5),('favorite_10',v_favorites>=10),
  ('first_review',v_reviews>=1),('critic_3_reviews',v_reviews>=3),('review_10',v_reviews>=10),
  ('regular_7_days',v_streak>=7),('streak_30',v_streak>=30),('streak_100',v_streak>=100),
  ('follow_3_players',v_follows>=3),('follow_5_players',v_follows>=5),('join_3_groups',v_groups_joined>=3),('join_5_groups',v_groups_joined>=5),
  ('group_creator',v_owned_groups>=1),('group_creator_5',v_owned_groups>=5),('community_message_daily',v_messages_today>0),
  ('weekly_3_days',v_week_visits>=3),('pro_weekly_5_days',v_pro and v_week_visits>=5)
 ) as earned(key,qualifies) where earned.qualifies on conflict(user_id,achievement_key) do nothing;
end;$function$;
revoke all on function private.pv35_sync_user_achievements(uuid) from public,anon,authenticated;
create or replace function private.pv35_sync_achievements_after_social_activity()
returns trigger language plpgsql security definer set search_path='' as $function$
declare v_uid uuid;
begin
 if tg_table_name='pv_next_follows' then v_uid:=new.follower_id; else v_uid:=new.user_id; end if;
 perform private.pv35_sync_user_achievements(v_uid);
 return new;
end;$function$;
revoke all on function private.pv35_sync_achievements_after_social_activity() from public,anon,authenticated;
drop trigger if exists pv35_achievements_after_follow on public.pv_next_follows;
create trigger pv35_achievements_after_follow after insert on public.pv_next_follows for each row execute function private.pv35_sync_achievements_after_social_activity();
drop trigger if exists pv35_achievements_after_group_join on public.pv_next_room_members;
create trigger pv35_achievements_after_group_join after insert on public.pv_next_room_members for each row execute function private.pv35_sync_achievements_after_social_activity();
drop trigger if exists pv35_achievements_after_community_message on public.pv_next_room_messages;
create trigger pv35_achievements_after_community_message after insert on public.pv_next_room_messages for each row execute function private.pv35_sync_achievements_after_social_activity();
select private.pv35_sync_user_achievements(id) from auth.users;
notify pgrst,'reload schema';
