
do $block$
declare r record;
begin
  for r in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relkind='r' and c.relrowsecurity
      and c.relname <> 'pv_emergency_public_status_state'
  loop
    execute format('drop policy if exists pv_emergency_owner_only_safe_mode on public.%I', r.relname);

    if r.relname = 'pv21_notifications' then
      execute 'drop policy if exists pv_emergency_notifications_select_guard on public.pv21_notifications';
      execute 'drop policy if exists pv_emergency_notifications_insert_guard on public.pv21_notifications';
      execute 'drop policy if exists pv_emergency_notifications_update_guard on public.pv21_notifications';
      execute 'drop policy if exists pv_emergency_notifications_delete_guard on public.pv21_notifications';

      execute 'create policy pv_emergency_notifications_select_guard on public.pv21_notifications as restrictive for select to anon, authenticated using (
        private.pv_emergency_access_allowed()
        or (
          user_id = auth.uid()
          and (
            coalesce(idempotency_key, '''') like ''pv-emergency-public:%''
            or coalesce(idempotency_key, '''') like ''pv-emergency-safe-mode:%''
          )
        )
      )';
      execute 'create policy pv_emergency_notifications_insert_guard on public.pv21_notifications as restrictive for insert to anon, authenticated with check (private.pv_emergency_access_allowed())';
      execute 'create policy pv_emergency_notifications_update_guard on public.pv21_notifications as restrictive for update to anon, authenticated using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed())';
      execute 'create policy pv_emergency_notifications_delete_guard on public.pv21_notifications as restrictive for delete to anon, authenticated using (private.pv_emergency_access_allowed())';
    else
      execute format(
        'create policy pv_emergency_owner_only_safe_mode on public.%I as restrictive for all to anon, authenticated using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed())',
        r.relname
      );
    end if;
  end loop;
end
$block$;
