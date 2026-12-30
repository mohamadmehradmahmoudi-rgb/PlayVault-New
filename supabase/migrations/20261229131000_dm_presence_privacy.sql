-- Presence privacy: let each user hide online/last-seen status from contacts.
-- Existing presence writes continue to update timestamps without changing this preference.
alter table public.pv22_dm_presence
  add column if not exists show_presence boolean not null default true;

drop policy if exists pv22_dm_presence_contacts_read on public.pv22_dm_presence;
create policy pv22_dm_presence_contacts_read on public.pv22_dm_presence
for select to authenticated using (
  user_id=(select auth.uid())
  or (
    show_presence=true
    and private.pv_dm_users_share_conversation((select auth.uid()),user_id)
  )
);

create or replace function public.pv2647_set_dm_presence_visibility(p_visible boolean)
returns boolean language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  insert into public.pv22_dm_presence(user_id,last_seen_at,updated_at,show_presence)
    values(v_user,now(),now(),coalesce(p_visible,true))
  on conflict(user_id) do update
    set show_presence=excluded.show_presence,updated_at=now();
  return true;
end;
$$;
revoke all on function public.pv2647_set_dm_presence_visibility(boolean) from public,anon;
grant execute on function public.pv2647_set_dm_presence_visibility(boolean) to authenticated;
