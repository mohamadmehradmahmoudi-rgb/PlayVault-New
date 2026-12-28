
create or replace function public.pv_emergency_chat_context(
  p_user_id uuid,
  p_incident_id uuid
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $function$
declare
  v_incident record;
  v_history jsonb;
  v_recent integer;
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'service_role_only';
  end if;

  select id, risk_score, reason, recommendation, status, target_user_id
    into v_incident
  from private.pv_emergency_incidents
  where id = p_incident_id
    and target_user_id = p_user_id
    and status in ('active','acknowledged');

  if not found or private.pv_emergency_is_owner(p_user_id)
     or private.pv_emergency_is_admin(p_user_id) then
    raise exception 'incident_not_found';
  end if;

  select count(*) into v_recent
  from private.pv_emergency_chat_messages
  where incident_id = p_incident_id
    and sender_role = 'user'
    and created_at > now() - interval '1 minute';
  if v_recent >= 8 then raise exception 'chat_rate_limited'; end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'role', case when sender_role = 'user' then 'user' else 'assistant' end,
    'content', content
  ) order by created_at), '[]'::jsonb)
  into v_history
  from (
    select sender_role, content, created_at
    from private.pv_emergency_chat_messages
    where incident_id = p_incident_id
    order by created_at desc
    limit 10
  ) recent;

  return jsonb_build_object(
    'risk_score', v_incident.risk_score,
    'reason', v_incident.reason,
    'recommendation', v_incident.recommendation,
    'history', v_history
  );
end;
$function$;

create or replace function public.pv_emergency_chat_store(
  p_user_id uuid,
  p_incident_id uuid,
  p_message text,
  p_reply text
) returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $function$
begin
  if coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'service_role_only';
  end if;
  if p_message is null or char_length(btrim(p_message)) not between 1 and 1500
     or p_reply is null or char_length(btrim(p_reply)) not between 1 and 2500 then
    raise exception 'invalid_message';
  end if;
  if not exists (
    select 1 from private.pv_emergency_incidents
    where id = p_incident_id and target_user_id = p_user_id
      and status in ('active','acknowledged')
  ) then
    raise exception 'incident_not_found';
  end if;

  insert into private.pv_emergency_chat_messages(incident_id, sender_role, content)
  values (p_incident_id, 'user', left(btrim(p_message), 1500)),
         (p_incident_id, 'assistant', left(btrim(p_reply), 2500));

  insert into private.pv_emergency_audit_log(actor_id, action, incident_id, details)
  values (p_user_id, 'user_chat_message', p_incident_id,
    jsonb_build_object('message_length', char_length(p_message), 'reply_length', char_length(p_reply)));

  return true;
end;
$function$;

revoke all on function public.pv_emergency_chat_context(uuid,uuid) from public, anon, authenticated;
revoke all on function public.pv_emergency_chat_store(uuid,uuid,text,text) from public, anon, authenticated;
grant execute on function public.pv_emergency_chat_context(uuid,uuid) to service_role;
grant execute on function public.pv_emergency_chat_store(uuid,uuid,text,text) to service_role;
revoke all on function public.pv_emergency_chat_send(uuid,text) from public, anon, authenticated;
