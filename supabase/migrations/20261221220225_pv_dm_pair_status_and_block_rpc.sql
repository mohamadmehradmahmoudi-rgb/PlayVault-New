create or replace function public.pv2647_dm_pair_status(p_other_user_id uuid)
returns table(blocked_by_me boolean,blocked_me boolean)
language plpgsql stable security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if p_other_user_id is null or p_other_user_id=v_user then raise exception 'invalid_user_pair' using errcode='22023'; end if;
  return query
  select
    exists(select 1 from public.pv22_user_blocks b where b.blocker_id=v_user and b.blocked_id=p_other_user_id)
      or exists(select 1 from public.pv22_blocks b where b.blocker_id=v_user and b.blocked_id=p_other_user_id),
    exists(select 1 from public.pv22_user_blocks b where b.blocker_id=p_other_user_id and b.blocked_id=v_user)
      or exists(select 1 from public.pv22_blocks b where b.blocker_id=p_other_user_id and b.blocked_id=v_user);
end;
$$;
revoke all on function public.pv2647_dm_pair_status(uuid) from public,anon;
grant execute on function public.pv2647_dm_pair_status(uuid) to authenticated;

create or replace function public.pv2647_toggle_dm_block(p_other_user_id uuid,p_block boolean)
returns boolean
language plpgsql security definer
set search_path to 'pg_catalog','public','private'
as $$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if p_other_user_id is null or p_other_user_id=v_user then raise exception 'invalid_user_pair' using errcode='22023'; end if;
  if not exists(select 1 from auth.users u where u.id=p_other_user_id) then raise exception 'user_not_found' using errcode='22023'; end if;
  if p_block then
    insert into public.pv22_user_blocks(blocker_id,blocked_id)
    values(v_user,p_other_user_id)
    on conflict(blocker_id,blocked_id) do nothing;
  else
    delete from public.pv22_user_blocks where blocker_id=v_user and blocked_id=p_other_user_id;
    delete from public.pv22_blocks where blocker_id=v_user and blocked_id=p_other_user_id;
  end if;
  return true;
end;
$$;
revoke all on function public.pv2647_toggle_dm_block(uuid,boolean) from public,anon;
grant execute on function public.pv2647_toggle_dm_block(uuid,boolean) to authenticated;
