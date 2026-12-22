create or replace function private.pv21_delete_own_notifications()
returns integer
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_user_id uuid;
  v_deleted integer := 0;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'authentication_required' using errcode = '28000';
  end if;

  if not private.pv_emergency_access_allowed() then
    raise exception 'emergency_access_restricted' using errcode = '42501';
  end if;

  delete from public.pv21_notifications
  where user_id = v_user_id;

  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$function$;

revoke all on function private.pv21_delete_own_notifications() from public;
revoke all on function private.pv21_delete_own_notifications() from anon;
grant execute on function private.pv21_delete_own_notifications() to authenticated;

comment on function private.pv21_delete_own_notifications() is
'Permanently deletes only the calling authenticated user notifications, respecting emergency safe mode.';
