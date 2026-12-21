-- Replace the former MFA assurance gate with short-lived password reauthentication.
-- Sensitive operations still require a verified authenticated user, the exact owner/admin
-- membership row, and a fresh auth_time claim (10 minutes). No role is granted by this migration.

create or replace function private.pv_recent_password_auth()
returns boolean
language plpgsql
stable
security invoker
set search_path = pg_catalog, auth
as $$
declare
  v_auth_time text;
  v_epoch bigint;
begin
  if auth.uid() is null then return false; end if;
  v_auth_time := auth.jwt() ->> 'auth_time';
  if v_auth_time is null or v_auth_time !~ '^[0-9]{1,12}$' then return false; end if;
  v_epoch := v_auth_time::bigint;
  return v_epoch >= extract(epoch from (now() - interval '10 minutes'))::bigint
     and v_epoch <= extract(epoch from (now() + interval '30 seconds'))::bigint;
exception when others then
  return false;
end;
$$;

revoke all on function private.pv_recent_password_auth() from public, anon;
grant execute on function private.pv_recent_password_auth() to authenticated;

do $$
declare
  r record;
  v_definition text;
  v_changed integer := 0;
begin
  for r in
    select p.oid, n.nspname, p.proname
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where p.prokind = 'f'
      and n.nspname = 'public'
      and pg_get_functiondef(p.oid) ilike '%aal2%'
  loop
    v_definition := pg_get_functiondef(r.oid);
    v_definition := replace(v_definition,
      'coalesce(auth.jwt()->>''aal'',''aal1'') <> ''aal2''',
      'NOT private.pv_recent_password_auth()');
    v_definition := replace(v_definition,
      'coalesce(auth.jwt()->>''aal'', ''aal1'') <> ''aal2''',
      'NOT private.pv_recent_password_auth()');
    v_definition := replace(v_definition,
      'coalesce(auth.jwt()->>''aal'',''aal1'') = ''aal2''',
      'private.pv_recent_password_auth()');
    if v_definition <> pg_get_functiondef(r.oid) then
      v_definition := replace(v_definition, 'mfa_required', 'recent_password_auth_required');
      execute v_definition;
      v_changed := v_changed + 1;
    end if;
  end loop;
  if v_changed <> 16 then
    raise exception 'Expected to replace 16 MFA-gated public functions, changed %; migration aborted.', v_changed;
  end if;
end;
$$;

drop policy if exists pv21_notifications_select_owner_or_self on public.pv21_notifications;
create policy pv21_notifications_select_owner_or_self
on public.pv21_notifications
for select to authenticated
using (
  user_id = (select auth.uid())
  or (
    (select private.pv_recent_password_auth())
    and (select private.pv_emergency_is_owner(auth.uid()))
  )
);

comment on function private.pv_recent_password_auth() is
  'True only for a verified authenticated session whose auth_time is within the last 10 minutes. Used as a password reauthentication step-up in place of MFA for PlayVault owner/admin operations.';
