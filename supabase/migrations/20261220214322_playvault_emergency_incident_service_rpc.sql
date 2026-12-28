
create or replace function public.pv_emergency_create_incident(
  p_target_user_id uuid, p_risk_score integer, p_reason text,
  p_recommendation text default '', p_evidence jsonb default '{}'::jsonb
) returns jsonb
language sql security definer
set search_path = pg_catalog, public, private
as $$
  select private.pv_emergency_create_incident(
    p_target_user_id,p_risk_score,p_reason,p_recommendation,p_evidence
  );
$$;
revoke all on function public.pv_emergency_create_incident(uuid,integer,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.pv_emergency_create_incident(uuid,integer,text,text,jsonb) to service_role;
