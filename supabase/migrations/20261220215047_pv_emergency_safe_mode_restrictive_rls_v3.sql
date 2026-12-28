do $$
declare
  r record;
  policy_name text := 'pv_emergency_owner_only_safe_mode';
begin
  -- Apply a RESTRICTIVE guard to every RLS-protected public table.
  -- The public status singleton is intentionally excluded so visitors can
  -- learn that the site is in Safe Mode and see its expiry timestamp.
  for r in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public'
      and c.relkind in ('r','p')
      and c.relrowsecurity = true
      and c.relname <> 'pv_emergency_public_status_state'
  loop
    execute format('drop policy if exists %I on public.%I', policy_name, r.relname);
    execute format(
      'create policy %I on public.%I as restrictive for all to anon, authenticated using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed())',
      policy_name, r.relname
    );
  end loop;
end
$$;
