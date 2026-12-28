-- Password re-authentication step-up for privileged PlayVault actions.
-- The proof is bound to the exact Supabase session_id and expires after ten minutes.
create schema if not exists private;

create table if not exists private.pv_sensitive_stepups (
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null,
  verified_at timestamptz not null default now(),
  expires_at timestamptz not null,
  primary key (user_id, session_id),
  constraint pv_sensitive_stepups_expiry_check check (expires_at > verified_at)
);

alter table private.pv_sensitive_stepups enable row level security;
revoke all on table private.pv_sensitive_stepups from public, anon, authenticated;
grant all on table private.pv_sensitive_stepups to service_role;

create or replace function public.pv_record_sensitive_stepup(p_user_id uuid, p_session_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = pg_catalog, private, auth
as $$
declare
  v_expiry timestamptz := now() + interval '10 minutes';
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'service_role_required' using errcode = '42501';
  end if;
  if p_user_id is null or p_session_id is null then
    raise exception 'invalid_stepup_identity' using errcode = '22023';
  end if;

  insert into private.pv_sensitive_stepups(user_id, session_id, verified_at, expires_at)
  values (p_user_id, p_session_id, now(), v_expiry)
  on conflict (user_id, session_id) do update
    set verified_at = excluded.verified_at,
        expires_at = excluded.expires_at;

  return v_expiry;
end;
$$;

revoke all on function public.pv_record_sensitive_stepup(uuid, uuid) from public, anon, authenticated;
grant execute on function public.pv_record_sensitive_stepup(uuid, uuid) to service_role;

create or replace function public.pv_sensitive_stepup_valid()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, private, auth
as $$
  select auth.uid() is not null
     and nullif(auth.jwt()->>'session_id', '') is not null
     and exists (
       select 1
       from private.pv_sensitive_stepups s
       where s.user_id = auth.uid()
         and s.session_id = (auth.jwt()->>'session_id')::uuid
         and s.expires_at > statement_timestamp()
     );
$$;

revoke all on function public.pv_sensitive_stepup_valid() from public, anon;
grant execute on function public.pv_sensitive_stepup_valid() to authenticated;

-- Replace only the old AAL2 predicates in the audited privileged functions.
do $$
declare
  r record;
  v_definition text;
  v_replaced text;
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
    v_replaced := regexp_replace(
      v_definition,
      'coalesce\(auth\.jwt\(\)->>''aal'',[[:space:]]*''aal1''\)[[:space:]]*<>[[:space:]]*''aal2''',
      'NOT public.pv_sensitive_stepup_valid()',
      'gi'
    );
    v_replaced := regexp_replace(
      v_replaced,
      'coalesce\(auth\.jwt\(\)->>''aal'',[[:space:]]*''aal1''\)[[:space:]]*=[[:space:]]*''aal2''',
      'public.pv_sensitive_stepup_valid()',
      'gi'
    );

    if v_replaced = v_definition then
      raise exception 'No supported AAL2 predicate found in public.%', r.proname;
    end if;

    execute v_replaced;
    v_count := v_count + 1;
  end loop;

  if v_count <> 16 then
    raise exception 'Expected to replace 16 privileged functions, replaced %', v_count;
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
    and lower(pg_get_functiondef(p.oid)) like '%aal2%';

  if v_remaining <> 0 then
    raise exception 'AAL2 dependency remains in % privileged functions', v_remaining;
  end if;
end;
$$;
