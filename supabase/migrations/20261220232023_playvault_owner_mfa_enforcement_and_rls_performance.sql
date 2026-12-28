do $audit_patch$
declare
  v_sig text;
  v_oid regprocedure;
  v_def text;
  v_new text;
  v_as integer;
  v_begin integer;
  v_sigs text[] := array[
    'public.pv22_owner_apply_sanction(uuid,text,text,integer)',
    'public.pv22_owner_security_alerts()',
    'public.pv22_owner_set_admin(uuid,boolean)',
    'public.pv_emergency_admin_dashboard()',
    'public.pv_emergency_owner_dashboard()',
    'public.pv_emergency_set_safe_mode(boolean,text)',
    'public.pv_emergency_approve_and_lockdown(uuid)'
  ];
begin
  foreach v_sig in array v_sigs loop
    v_oid := to_regprocedure(v_sig);
    if v_oid is null then raise exception 'Missing function: %',v_sig; end if;
    v_def := pg_get_functiondef(v_oid);
    if position('mfa_required' in v_def)>0 then continue; end if;
    v_as := position('AS $function$' in v_def);
    if v_as=0 then raise exception 'Function body marker missing: %',v_sig; end if;
    v_begin := position('BEGIN' in upper(substr(v_def,v_as+length('AS $function$'))));
    if v_begin=0 then raise exception 'BEGIN missing: %',v_sig; end if;
    v_begin := v_as+length('AS $function$')+v_begin-1+length('BEGIN');
    v_new := substr(v_def,1,v_begin) ||
      E'\n  IF coalesce(auth.jwt()->>''aal'',''aal1'') <> ''aal2'' THEN\n    RAISE EXCEPTION ''mfa_required'' USING ERRCODE = ''42501'';\n  END IF;\n' ||
      substr(v_def,v_begin+1);
    execute v_new;
  end loop;
end
$audit_patch$;

drop policy if exists pv_emergency_notifications_select_guard on public.pv21_notifications;
create policy pv_emergency_notifications_select_guard
on public.pv21_notifications
for select
to anon, authenticated
using (
  (select private.pv_emergency_access_allowed())
  or (
    user_id = (select auth.uid())
    and (
      coalesce(idempotency_key,'') like 'pv-emergency-public:%'
      or coalesce(idempotency_key,'') like 'pv-emergency-safe-mode:%'
    )
  )
);

create index if not exists pv_ai_messages_user_id_idx on private.pv_ai_messages(user_id);
create index if not exists pv_emergency_audit_log_actor_id_idx on private.pv_emergency_audit_log(actor_id);
create index if not exists pv_emergency_audit_log_incident_id_idx on private.pv_emergency_audit_log(incident_id);
create index if not exists pv_emergency_state_activated_by_idx on private.pv_emergency_state(activated_by);
create index if not exists pv22_owner_security_alerts_user_id_idx on public.pv22_owner_security_alerts(user_id);
create index if not exists pv22_owners_granted_by_idx on public.pv22_owners(granted_by);
create index if not exists pv24_orders_reviewed_by_idx on public.pv24_orders(reviewed_by);
create index if not exists pv29_error_events_user_id_idx on public.pv29_error_events(user_id);
create index if not exists pv29_feature_flags_updated_by_idx on public.pv29_feature_flags(updated_by);
create index if not exists pv29_game_news_created_by_idx on public.pv29_game_news(created_by);
create index if not exists pv30_feedback_reviewed_by_idx on public.pv30_feedback(reviewed_by);
