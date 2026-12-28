-- Emergency Shield v3: restrictive global lockdown, coordinated telemetry, and single-user alert routing.

create or replace function private.pv_emergency_guard_write()
returns trigger
language plpgsql
security definer
set search_path = 'pg_catalog','auth','private'
as $function$
begin
  if coalesce(auth.role(), '') in ('anon','authenticated')
     and not private.pv_emergency_access_allowed() then
    raise exception 'playvault_safe_mode_owner_only'
      using errcode = '42501';
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$function$;

do $$
declare r record;
begin
  for r in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public'
      and c.relkind in ('r','p')
      and c.relrowsecurity=true
      and c.relname <> 'pv_emergency_public_status_state'
  loop
    execute format('drop trigger if exists pv_emergency_guard_write on public.%I', r.relname);
    execute format(
      'create trigger pv_emergency_guard_write before insert or update or delete on public.%I for each row execute function private.pv_emergency_guard_write()',
      r.relname
    );
  end loop;
end
$$;

-- Admin business tools are disabled during Safe Mode; the private emergency
-- dashboard remains available through its separately guarded RPC.
create or replace function public.pv22_is_admin()
returns boolean
language sql
stable
security definer
set search_path = 'pg_catalog'
as $function$
  select case
    when private.pv_emergency_is_owner(auth.uid()) then true
    when private.pv_emergency_is_admin(auth.uid()) then private.pv_emergency_access_allowed()
    else false
  end;
$function$;

-- At most one user-facing emergency alert can be active at a time.
-- Global/system events still remain in the private incident dashboard.
create or replace function private.pv_emergency_create_incident(
  p_target_user_id uuid,
  p_risk_score integer,
  p_reason text,
  p_recommendation text default ''::text,
  p_evidence jsonb default '{}'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = 'pg_catalog','public','private'
as $function$
declare
  v_id uuid;
  v_target uuid;
  v_online boolean := false;
  v_alert_slot_available boolean := false;
begin
  if p_risk_score < 85 or p_risk_score > 100
     or p_reason is null or char_length(btrim(p_reason)) not between 1 and 1200 then
    raise exception 'invalid_emergency_incident';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('playvault_emergency_single_user_target', 0));

  select not exists (
    select 1
    from private.pv_emergency_incidents i
    where i.target_user_id is not null
      and (
        i.status = 'active'
        or (i.status = 'acknowledged' and i.created_at > now() - interval '10 minutes')
      )
  ) into v_alert_slot_available;

  if v_alert_slot_available then
    if p_target_user_id is not null then
      select p.user_id into v_target
      from public.pv246_presence p
      where p.user_id = p_target_user_id
        and p.last_seen_at > now() - interval '2 minutes'
        and not exists (select 1 from public.pv22_owners o where o.user_id = p.user_id)
        and not exists (select 1 from public.pv22_admins a where a.user_id = p.user_id)
        and not exists (select 1 from public.profiles pr where pr.id = p.user_id and pr.role = 'admin')
        and not exists (
          select 1 from private.pv_emergency_incidents i
          where i.target_user_id = p.user_id
            and i.status in ('active','acknowledged')
            and i.created_at > now() - interval '10 minutes'
        )
      order by p.last_seen_at desc
      limit 1;
    end if;

    if v_target is null then
      select p.user_id into v_target
      from public.pv246_presence p
      where p.last_seen_at > now() - interval '2 minutes'
        and not exists (select 1 from public.pv22_owners o where o.user_id = p.user_id)
        and not exists (select 1 from public.pv22_admins a where a.user_id = p.user_id)
        and not exists (select 1 from public.profiles pr where pr.id = p.user_id and pr.role = 'admin')
        and not exists (
          select 1 from private.pv_emergency_incidents i
          where i.target_user_id = p.user_id
            and i.status in ('active','acknowledged')
            and i.created_at > now() - interval '10 minutes'
        )
      group by p.user_id
      order by random()
      limit 1;
    end if;
  end if;

  v_online := v_target is not null;

  insert into private.pv_emergency_incidents(
    target_user_id, risk_score, reason, recommendation, evidence
  )
  values (
    v_target,
    p_risk_score,
    left(btrim(p_reason), 1200),
    left(coalesce(p_recommendation, ''), 1200),
    case when jsonb_typeof(p_evidence) = 'object' then p_evidence else '{}'::jsonb end
  )
  returning id into v_id;

  insert into private.pv_emergency_audit_log(action, incident_id, details)
  values (
    'high_risk_incident_created',
    v_id,
    jsonb_build_object(
      'risk_score', p_risk_score,
      'target_online', v_online,
      'target_user_id', v_target,
      'alert_slot_available', v_alert_slot_available
    )
  );

  return jsonb_build_object(
    'ok', true,
    'incident_id', v_id,
    'target_alert_enabled', v_online,
    'target_user_id', v_target,
    'admin_alert', 'private_admin_panel_only',
    'telegram_sent', false,
    'site_notification_sent', false
  );
end;
$function$;

create or replace function public.pv_emergency_admin_dashboard()
returns jsonb
language plpgsql
security definer
set search_path = 'pg_catalog','public','private'
as $function$
declare
  v_user uuid := auth.uid();
  v_until timestamptz;
  v_incidents jsonb;
  v_signals jsonb;
begin
  if v_user is null
     or not (private.pv_emergency_is_owner(v_user) or private.pv_emergency_is_admin(v_user)) then
    raise exception 'admin_or_owner_only';
  end if;

  select safe_mode_until into v_until
  from private.pv_emergency_state
  where singleton = true;

  select coalesce(jsonb_agg(x.row_data order by x.created_at desc), '[]'::jsonb)
  into v_incidents
  from (
    select i.created_at,
      jsonb_build_object(
        'id',i.id,'target_user_id',i.target_user_id,'risk_score',i.risk_score,
        'reason',i.reason,'recommendation',i.recommendation,'status',i.status,
        'created_at',i.created_at,'public_approved_at',i.public_approved_at,
        'chat',coalesce((
          select jsonb_agg(jsonb_build_object(
            'sender_role',m.sender_role,'content',m.content,'created_at',m.created_at
          ) order by m.created_at)
          from private.pv_emergency_chat_messages m where m.incident_id=i.id
        ),'[]'::jsonb)
      ) as row_data
    from private.pv_emergency_incidents i
    where i.created_at > now()-interval '30 days'
    order by i.created_at desc
    limit 100
  ) x;

  select coalesce(jsonb_agg(s.row_data order by s.created_at desc), '[]'::jsonb)
  into v_signals
  from (
    select q.created_at,
      jsonb_build_object(
        'created_at',q.created_at,'severity',q.severity,'source',q.source,
        'title',q.title,'summary',q.summary,'user_id',q.user_id,'path',q.path
      ) as row_data
    from (
      select si.occurred_at as created_at, si.severity::text as severity,
        'auth_security'::text as source, si.event_type::text as title,
        left(si.summary,500)::text as summary, null::uuid as user_id,
        left(coalesce(si.request_path,''),180)::text as path
      from private.pv_security_incidents si
      where si.occurred_at > now()-interval '24 hours'

      union all

      select a.created_at, 'notice'::text, 'rate_limit'::text, a.action::text,
        'رویداد ثبت‌شده توسط سامانه محدودسازی درخواست‌ها.'::text,
        a.user_id, null::text
      from public.pv33_abuse_events a
      where a.created_at > now()-interval '24 hours'

      union all

      select i.created_at, 'warning'::text, 'integrity'::text, i.event_type::text,
        left(coalesce(i.details,'{}'::jsonb)::text,500)::text,
        i.user_id, null::text
      from public.pv33_integrity_events i
      where i.created_at > now()-interval '24 hours'

      union all

      select e.created_at, 'warning'::text, coalesce(e.source,'security_alert')::text,
        e.title::text, left(e.summary,500)::text, null::uuid, null::text
      from public.pv_security_alert_events e
      where e.created_at > now()-interval '24 hours'

      union all

      select e.created_at, 'error'::text, 'runtime_error'::text,
        e.category::text, left(e.message,500)::text, e.user_id,
        left(coalesce(e.page_path,''),180)::text
      from public.pv29_error_events e
      where e.created_at > now()-interval '24 hours'
    ) q
    order by q.created_at desc
    limit 100
  ) s;

  return jsonb_build_object(
    'mode',jsonb_build_object(
      'safe_mode',coalesce(v_until>now(),false),
      'until',case when v_until>now() then v_until else null end
    ),
    'incidents',v_incidents,
    'signals',v_signals
  );
end;
$function$;
