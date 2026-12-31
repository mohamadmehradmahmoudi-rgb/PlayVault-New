-- Prevent newly claimed display names from colliding with existing accounts.
-- Existing duplicate names are grandfathered; unchanged names on existing accounts remain valid.
create or replace function private.pv_guard_new_display_name_unique()
returns trigger language plpgsql security definer set search_path = '' as $function$
declare
  v_name text;
  v_previous text := '';
begin
  v_name := left(btrim(coalesce(new.raw_user_meta_data->>'display_name',new.raw_user_meta_data->>'username',new.raw_user_meta_data->>'name','')),32);
  if tg_op = 'UPDATE' then
    v_previous := left(btrim(coalesce(old.raw_user_meta_data->>'display_name',old.raw_user_meta_data->>'username',old.raw_user_meta_data->>'name','')),32);
  end if;
  if v_name = '' or (tg_op = 'UPDATE' and lower(v_name) = lower(v_previous)) then return new; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('playvault-display-name:' || lower(v_name),0));
  if exists(select 1 from public.profiles p where lower(btrim(coalesce(p.display_name,'')))=lower(v_name) and p.id<>new.id)
     or exists(select 1 from public.pv21_profiles p where lower(btrim(coalesce(p.display_name,'')))=lower(v_name) and p.user_id<>new.id) then
    raise exception using errcode='23505',message='DISPLAY_NAME_ALREADY_TAKEN';
  end if;
  return new;
end;$function$;
revoke all on function private.pv_guard_new_display_name_unique() from public,anon,authenticated;
drop trigger if exists pv_guard_new_display_name_unique on auth.users;
create trigger pv_guard_new_display_name_unique before insert or update of raw_user_meta_data on auth.users
for each row execute function private.pv_guard_new_display_name_unique();
