
create or replace function public.pv22_register_trusted_device(
  p_device_id text,
  p_user_agent text default '',
  p_permanent boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog
as $$
declare
  v_user_id uuid := auth.uid();
  v_known boolean := false;
  v_was_permanent boolean := false;
  v_active_sessions integer := 0;
  v_event text := null;
  v_name text := 'کاربر';
begin
  if v_user_id is null then raise exception 'Authentication required'; end if;
  if p_device_id is null or p_device_id !~ '^[A-Za-z0-9._:-]{20,80}$' then raise exception 'Invalid device identifier'; end if;

  select d.permanent_enabled into v_was_permanent
  from public.pv22_trusted_devices d
  where d.user_id = v_user_id and d.device_id = p_device_id;
  v_known := found;

  select count(*)::integer into v_active_sessions
  from public.pv246_presence p
  where p.user_id = v_user_id and p.last_seen_at >= now() - interval '2 minutes';

  select coalesce(nullif(p.display_name,''), 'کاربر') into v_name
  from public.pv21_profiles p where p.user_id = v_user_id;
  v_name := coalesce(v_name, 'کاربر');

  insert into public.pv22_trusted_devices(user_id, device_id, user_agent, permanent_enabled, last_seen_at)
  values (v_user_id, p_device_id, left(coalesce(p_user_agent,''),300), coalesce(p_permanent,false), now())
  on conflict (user_id, device_id) do update
    set user_agent = excluded.user_agent,
        permanent_enabled = excluded.permanent_enabled,
        last_seen_at = now();

  if not v_known then
    v_event := 'new_device';
  elsif coalesce(p_permanent,false) and not coalesce(v_was_permanent,false) then
    v_event := 'permanent_login_enabled';
  elsif v_active_sessions >= 3 and not exists (
    select 1 from public.pv22_owner_security_alerts a
    where a.user_id = v_user_id
      and a.event_type = 'multiple_sessions'
      and a.details->>'device_id' = p_device_id
      and a.created_at >= now() - interval '30 minutes'
  ) then
    v_event := 'multiple_sessions';
  end if;

  if v_event is not null then
    insert into public.pv22_owner_security_alerts(user_id, event_type, details)
    values (v_user_id, v_event, jsonb_build_object(
      'display_name', v_name,
      'device_id', p_device_id,
      'device', left(coalesce(p_user_agent,''),300),
      'permanent_login', coalesce(p_permanent,false),
      'active_sessions', v_active_sessions,
      'risk', case when v_active_sessions >= 3 then 'high' else 'medium' end
    ));
  end if;

  return jsonb_build_object('registered', true, 'new_device', not v_known, 'event', v_event, 'active_sessions', v_active_sessions);
end;
$$;
revoke all on function public.pv22_register_trusted_device(text,text,boolean) from public, anon;
grant execute on function public.pv22_register_trusted_device(text,text,boolean) to authenticated;
