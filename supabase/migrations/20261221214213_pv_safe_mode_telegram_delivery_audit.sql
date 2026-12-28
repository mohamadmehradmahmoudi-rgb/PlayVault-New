create or replace function public.pv_log_safe_mode_delivery_result(
  p_actor_id uuid,
  p_event_key text,
  p_enabled boolean,
  p_telegram_sent boolean,
  p_admin_site_alert_sent boolean,
  p_alert_error text,
  p_alert_http_status integer
) returns boolean
language plpgsql
security definer
set search_path to 'pg_catalog','public','private'
as $$
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'service_role_only' using errcode='42501';
  end if;
  if p_actor_id is null
     or coalesce(p_event_key,'') !~ '^[A-Za-z0-9._:-]{12,150}$'
     or length(coalesce(p_alert_error,''))>500
     or (p_alert_http_status is not null and p_alert_http_status not between 100 and 599) then
    raise exception 'invalid_safe_mode_delivery_result' using errcode='22023';
  end if;
  insert into private.pv_emergency_audit_log(actor_id,action,details)
  values(p_actor_id,'safe_mode_delivery_result',jsonb_build_object(
    'event_key',p_event_key,'enabled',p_enabled,'telegram_sent',p_telegram_sent,
    'admin_site_alert_sent',p_admin_site_alert_sent,'alert_error',nullif(p_alert_error,''),
    'alert_http_status',p_alert_http_status,'recorded_at',now()
  ));
  return true;
end;
$$;
revoke all on function public.pv_log_safe_mode_delivery_result(uuid,text,boolean,boolean,boolean,text,integer) from public,anon,authenticated;
grant execute on function public.pv_log_safe_mode_delivery_result(uuid,text,boolean,boolean,boolean,text,integer) to service_role;
