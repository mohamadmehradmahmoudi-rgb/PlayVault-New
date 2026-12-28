-- Keep public profile names aligned with the name entered during signup/account updates.
create or replace function private.pv_sync_profile_display_name()
returns trigger language plpgsql security definer set search_path='' as $function$
declare v_name text;
begin
 v_name:=left(btrim(coalesce(new.raw_user_meta_data->>'display_name',new.raw_user_meta_data->>'username','')),32);
 if v_name='' then v_name:=left(btrim(split_part(coalesce(new.email,''),'@',1)),32); end if;
 if v_name='' then v_name:='کاربر'; end if;
 insert into public.pv21_profiles(user_id,display_name)
 values(new.id,v_name)
 on conflict(user_id) do update set display_name=excluded.display_name,updated_at=now();
 return new;
end;$function$;
revoke all on function private.pv_sync_profile_display_name() from public,anon,authenticated;
drop trigger if exists pv_sync_profile_display_name_auth on auth.users;
create trigger pv_sync_profile_display_name_auth after insert or update of raw_user_meta_data,email on auth.users
for each row execute function private.pv_sync_profile_display_name();

update public.pv21_profiles p
set display_name=left(btrim(coalesce(nullif(u.raw_user_meta_data->>'display_name',''),nullif(u.raw_user_meta_data->>'username',''),nullif(split_part(coalesce(u.email,''),'@',1),''),'کاربر')),32),
    updated_at=now()
from auth.users u
where u.id=p.user_id;

create or replace function public.pv2645_search_players(search_term text)
returns table(user_id uuid,display_name text,avatar text)
language sql stable security definer set search_path='pg_catalog' as $function$
 with term as (
  select left(btrim(coalesce(search_term,'')),64) as q,
   replace(replace(replace(left(btrim(coalesce(search_term,'')),64),'!','!!'),'%','!%'),'_','!_') as escaped_q
 ), accounts as (
  select au.id as account_id,
   coalesce(nullif(btrim(au.raw_user_meta_data->>'display_name'),''),nullif(btrim(au.raw_user_meta_data->>'username'),''),nullif(btrim(vp.display_name),''),nullif(btrim(p.display_name),''),'بازیکن') as public_name,
   coalesce(nullif(vp.avatar,''),'🎮') as public_avatar,
   nullif(btrim(au.raw_user_meta_data->>'username'),'') as public_username
  from auth.users au
  left join public.pv21_profiles vp on vp.user_id=au.id
  left join public.profiles p on p.id=au.id
 )
 select a.account_id,a.public_name,a.public_avatar
 from accounts a cross join term t
 where auth.uid() is not null and private.pv_emergency_access_allowed() and t.q<>''
  and a.account_id<>auth.uid()
  and (a.public_name ilike ('%'||t.escaped_q||'%') escape '!' or coalesce(a.public_username,'') ilike ('%'||t.escaped_q||'%') escape '!')
 order by case when lower(a.public_name)=lower(t.q) then 0 when a.public_name ilike (t.escaped_q||'%') escape '!' then 1 else 2 end,lower(a.public_name)
 limit 5;
$function$;
revoke all on function public.pv2645_search_players(text) from public,anon;
grant execute on function public.pv2645_search_players(text) to authenticated;
notify pgrst,'reload schema';
