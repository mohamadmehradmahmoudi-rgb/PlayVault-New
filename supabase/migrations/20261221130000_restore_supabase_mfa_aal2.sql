-- Restore the original Supabase MFA/AAL2 predicates and remove the temporary
-- password-step-up mechanism. This does not alter role elevation protections
-- or private-message notification triggers.
do $$
declare
  r record;
  v_definition text;
  v_restored text;
  v_count integer := 0;
  v_remaining integer;
begin
  for r in
    select p.oid, p.proname
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.prokind = 'f'
      and p.proname = any (array[
        'pv22_admin_analytics',
        'pv22_admin_apply_sanction',
        'pv22_owner_apply_sanction',
        'pv22_owner_list_users',
        'pv22_owner_security_alerts',
        'pv22_owner_set_admin',
        'pv246_admin_login_analytics',
        'pv24_admin_recent_audit',
        'pv24_admin_review_order',
        'pv24_admin_save_payment_settings',
        'pv_ai_list_knowledge_for_embedding',
        'pv_ai_store_knowledge_embedding',
        'pv_emergency_admin_dashboard',
        'pv_emergency_approve_and_lockdown',
        'pv_emergency_owner_dashboard',
        'pv_emergency_set_safe_mode'
      ])
  loop
    v_definition := pg_get_functiondef(r.oid);
    v_restored := replace(v_definition, 'NOT public.pv_sensitive_stepup_valid()', 'coalesce(auth.jwt()->>''aal'',''aal1'') <> ''aal2''');
    v_restored := replace(v_restored, 'public.pv_sensitive_stepup_valid()', 'coalesce(auth.jwt()->>''aal'',''aal1'') = ''aal2''');

    if v_restored = v_definition then
      raise exception 'No password-step-up predicate found in public.%', r.proname;
    end if;

    execute v_restored;
    v_count := v_count + 1;
  end loop;

  if v_count <> 16 then
    raise exception 'Expected to restore 16 MFA-gated functions, restored %', v_count;
  end if;

  select count(*) into v_remaining
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and p.proname = any (array[
      'pv22_admin_analytics',
      'pv22_admin_apply_sanction',
      'pv22_owner_apply_sanction',
      'pv22_owner_list_users',
      'pv22_owner_security_alerts',
      'pv22_owner_set_admin',
      'pv246_admin_login_analytics',
      'pv24_admin_recent_audit',
      'pv24_admin_review_order',
      'pv24_admin_save_payment_settings',
      'pv_ai_list_knowledge_for_embedding',
      'pv_ai_store_knowledge_embedding',
      'pv_emergency_admin_dashboard',
      'pv_emergency_approve_and_lockdown',
      'pv_emergency_owner_dashboard',
      'pv_emergency_set_safe_mode'
    ])
    and lower(pg_get_functiondef(p.oid)) like '%pv_sensitive_stepup_valid%';

  if v_remaining <> 0 then
    raise exception 'Password-step-up dependency remains in % functions', v_remaining;
  end if;
end;
$$;

drop function if exists public.pv_sensitive_stepup_valid();
drop function if exists public.pv_record_sensitive_stepup(uuid, uuid);
drop table if exists private.pv_sensitive_stepups;
