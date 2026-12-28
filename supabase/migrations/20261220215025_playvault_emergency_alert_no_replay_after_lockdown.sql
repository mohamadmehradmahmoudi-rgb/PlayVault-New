
create or replace function public.pv_emergency_my_alert()
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $function$
declare
  v_user uuid := auth.uid();
  v_row record;
begin
  if v_user is null or private.pv_emergency_is_owner(v_user)
     or private.pv_emergency_is_admin(v_user) then
    return null;
  end if;

  -- Once the owner has approved the incident and Safe Mode has been activated,
  -- the user remains on the lockdown screen; do not replay the individual alert later.
  if exists (
    select 1 from private.pv_emergency_state
    where singleton = true and safe_mode_until > now()
  ) then
    return null;
  end if;

  select id, risk_score, reason, recommendation, created_at
    into v_row
  from private.pv_emergency_incidents
  where target_user_id = v_user
    and status = 'active'
    and risk_score >= 85
    and safe_mode_activated_at is null
  order by created_at desc
  limit 1;

  if not found then return null; end if;
  return jsonb_build_object(
    'id', v_row.id,
    'risk_score', v_row.risk_score,
    'reason', v_row.reason,
    'recommendation', v_row.recommendation,
    'created_at', v_row.created_at
  );
end;
$function$;

revoke all on function public.pv_emergency_my_alert() from public, anon;
grant execute on function public.pv_emergency_my_alert() to authenticated;
