do $$
declare r record;v_count integer:=0;
begin
 for r in
  select c.oid,n.nspname,c.relname
  from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relkind in ('r','p') and c.relrowsecurity
    and c.relname<>'pv_emergency_public_status_state'
    and (
      has_table_privilege('anon',c.oid,'SELECT') or has_table_privilege('authenticated',c.oid,'SELECT')
      or has_table_privilege('anon',c.oid,'INSERT') or has_table_privilege('authenticated',c.oid,'INSERT')
      or has_table_privilege('anon',c.oid,'UPDATE') or has_table_privilege('authenticated',c.oid,'UPDATE')
      or has_table_privilege('anon',c.oid,'DELETE') or has_table_privilege('authenticated',c.oid,'DELETE')
    )
 loop
  execute format('drop policy if exists pv_emergency_global_lock on %I.%I',r.nspname,r.relname);
  execute format('create policy pv_emergency_global_lock on %I.%I as restrictive for all to anon, authenticated using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed())',r.nspname,r.relname);
  v_count:=v_count+1;
 end loop;
 raise notice 'Installed global Safe Mode RLS gate on % public tables',v_count;
end $$;
