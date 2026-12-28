-- Keep both profile stores synchronized with the exact signup display name.
create or replace function private.pv_sync_profile_display_name()
returns trigger language plpgsql security definer set search_path='' as $function$
declare v_name text;
begin
 v_name:=left(btrim(coalesce(new.raw_user_meta_data->>'display_name',new.raw_user_meta_data->>'username',new.raw_user_meta_data->>'name','')),32);
 if v_name='' then v_name:=left(btrim(split_part(coalesce(new.email,''),'@',1)),32); end if;
 if v_name='' then v_name:='کاربر'; end if;
 insert into public.profiles(id,display_name) values(new.id,v_name)
 on conflict(id) do update set display_name=excluded.display_name;
 insert into public.pv21_profiles(user_id,display_name) values(new.id,v_name)
 on conflict(user_id) do update set display_name=excluded.display_name,updated_at=now();
 return new;
end;$function$;
revoke all on function private.pv_sync_profile_display_name() from public,anon,authenticated;

update public.profiles p
set display_name=left(btrim(coalesce(nullif(u.raw_user_meta_data->>'display_name',''),nullif(u.raw_user_meta_data->>'username',''),nullif(u.raw_user_meta_data->>'name',''),nullif(split_part(coalesce(u.email,''),'@',1),''),'کاربر')),32)
from auth.users u where u.id=p.id;

insert into public.pv21_profiles(user_id,display_name)
select u.id,left(btrim(coalesce(nullif(u.raw_user_meta_data->>'display_name',''),nullif(u.raw_user_meta_data->>'username',''),nullif(u.raw_user_meta_data->>'name',''),nullif(split_part(coalesce(u.email,''),'@',1),''),'کاربر')),32)
from auth.users u
on conflict(user_id) do update set display_name=excluded.display_name,updated_at=now();
notify pgrst,'reload schema';
