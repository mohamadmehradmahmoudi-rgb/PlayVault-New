-- Reward real social participation once per meaningful action; repeated spam cannot farm XP.
create or replace function private.pv_next_xp_after_follow()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 perform private.pv_next_award_xp(new.follower_id,'follow:'||new.followed_id::text,'دنبال‌کردن بازیکن',5);
 return new;
end;$function$;
revoke all on function private.pv_next_xp_after_follow() from public,anon,authenticated;
drop trigger if exists pv_next_xp_follow_insert on public.pv_next_follows;
create trigger pv_next_xp_follow_insert after insert on public.pv_next_follows for each row execute function private.pv_next_xp_after_follow();

create or replace function private.pv_next_xp_after_group_join()
returns trigger language plpgsql security definer set search_path='' as $function$
begin
 perform private.pv_next_award_xp(new.user_id,'group_join:'||new.room_id::text,'پیوستن به گروه',10);
 return new;
end;$function$;
revoke all on function private.pv_next_xp_after_group_join() from public,anon,authenticated;
drop trigger if exists pv_next_xp_group_join_insert on public.pv_next_room_members;
create trigger pv_next_xp_group_join_insert after insert on public.pv_next_room_members for each row execute function private.pv_next_xp_after_group_join();

create or replace function private.pv_next_xp_after_room_message()
returns trigger language plpgsql security definer set search_path='' as $function$
declare v_day date:=(now() at time zone 'Asia/Tehran')::date;
begin
 perform private.pv_next_award_xp(new.user_id,'room_message_day:'||v_day::text,'مشارکت روزانه در انجمن',2);
 return new;
end;$function$;
revoke all on function private.pv_next_xp_after_room_message() from public,anon,authenticated;
drop trigger if exists pv_next_xp_room_message_insert on public.pv_next_room_messages;
create trigger pv_next_xp_room_message_insert after insert on public.pv_next_room_messages for each row execute function private.pv_next_xp_after_room_message();
notify pgrst,'reload schema';
