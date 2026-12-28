-- Convert emergency access gates from permissive policies to restrictive policies.
-- This preserves each table's existing owner/user/admin policy while AND-ing the
-- emergency gate with it. A permissive gate would otherwise grant broad access
-- whenever safe mode is inactive (pv_emergency_access_allowed() = true).

do $migration$
declare
  r record;
  v_roles text;
  v_count integer := 0;
begin
  for r in
    select schemaname, tablename, policyname, roles
    from pg_policies
    where schemaname = 'public'
      and cmd = 'ALL'
      and qual = 'private.pv_emergency_access_allowed()'
      and with_check = 'private.pv_emergency_access_allowed()'
    order by tablename, policyname
  loop
    select string_agg(
      case when role_name = 'public' then 'PUBLIC' else quote_ident(role_name) end,
      ', ' order by role_name
    )
    into v_roles
    from unnest(r.roles) as role_item(role_name);

    execute format('drop policy %I on %I.%I',
      r.policyname, r.schemaname, r.tablename);

    execute format(
      'create policy %I on %I.%I as restrictive for all to %s using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed())',
      r.policyname, r.schemaname, r.tablename, v_roles
    );

    v_count := v_count + 1;
  end loop;

  if v_count <> 80 then
    raise exception 'Expected to harden 80 emergency guard policies, changed %', v_count;
  end if;
end
$migration$;

-- Runtime invariant: all emergency gates must now be restrictive.
do $verify$
declare
  v_bad integer;
begin
  select count(*) into v_bad
  from pg_policies
  where schemaname = 'public'
    and cmd = 'ALL'
    and qual = 'private.pv_emergency_access_allowed()'
    and with_check = 'private.pv_emergency_access_allowed()'
    and permissive <> 'RESTRICTIVE';

  if v_bad <> 0 then
    raise exception 'Emergency gate policies remain permissive: %', v_bad;
  end if;
end
$verify$;
