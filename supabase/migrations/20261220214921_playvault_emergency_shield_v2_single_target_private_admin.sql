
-- PlayVault Emergency Shield v2: one online target, private admin console, no pre-approval site notifications.
create or replace function private.pv_emergency_create_incident(
  p_target_user_id uuid,
  p_risk_score integer,
  p_reason text,
  p_recommendation text default '',
  p_evidence jsonb default '{}'::jsonb
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $function$
declare
  v_id uuid;
  v_target uuid;
  v_online boolean := false;
begin
  if p_risk_score < 85 or p_risk_score > 100
     or p_reason is null or char_length(btrim(p_reason)) not between 1 and 1200 then
    raise exception 'invalid_emergency_incident';
  end if;

  -- Serialize assignment so concurrent incidents do not alert multiple users at once.
  perform pg_advisory_xact_lock(hashtextextended('playvault_emergency_single_user_target', 0));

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

  -- If the event did not identify an eligible online account, choose one online
  -- non-privileged account at random. A single incident can target only one account.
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

  -- No site notification or Telegram delivery before owner approval.
  -- Owner/admin consoles read this private incident record through a guarded RPC.
  insert into private.pv_emergency_audit_log(action, incident_id, details)
  values (
    'high_risk_incident_created',
    v_id,
    jsonb_build_object('risk_score', p_risk_score, 'target_online', v_online, 'target_user_id', v_target)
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

create or replace function public.pv_emergency_chat_send(
  p_incident_id uuid,
  p_message text
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $function$
declare
  v_user uuid := auth.uid();
  v_reply text;
begin
  if v_user is null or private.pv_emergency_is_owner(v_user)
     or private.pv_emergency_is_admin(v_user) then
    raise exception 'not_allowed';
  end if;
  if p_message is null or char_length(btrim(p_message)) not between 1 and 1500 then
    raise exception 'invalid_message';
  end if;
  if not exists (
    select 1 from private.pv_emergency_incidents
    where id = p_incident_id and target_user_id = v_user
      and status in ('active','acknowledged')
  ) then
    raise exception 'incident_not_found';
  end if;

  insert into private.pv_emergency_chat_messages(incident_id, sender_role, content)
  values (p_incident_id, 'user', left(btrim(p_message), 1500));

  v_reply := 'ممنون که توضیح دادی. نگران نباش؛ فعلاً روی لینک‌ها یا پیام‌های مشکوک کلیک نکن و رمز یا کد ورودت را برای هیچ‌کس نفرست. لطفاً متن دقیق خطا یا کاری را که درست قبل از هشدار انجام دادی بنویس.';
  insert into private.pv_emergency_chat_messages(incident_id, sender_role, content)
  values (p_incident_id, 'assistant', v_reply);

  insert into private.pv_emergency_audit_log(actor_id, action, incident_id, details)
  values (v_user, 'user_chat_message', p_incident_id,
    jsonb_build_object('message_length', char_length(p_message)));

  -- Owner/admin dashboards poll this private record; do not use site notifications or Telegram.
  return jsonb_build_object('reply', v_reply, 'reported_to_private_admin_panel', true);
end;
$function$;

create or replace function public.pv_emergency_admin_dashboard()
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $function$
declare
  v_user uuid := auth.uid();
  v_until timestamptz;
begin
  if v_user is null
     or not (private.pv_emergency_is_owner(v_user) or private.pv_emergency_is_admin(v_user)) then
    raise exception 'admin_or_owner_only';
  end if;

  select safe_mode_until into v_until
  from private.pv_emergency_state
  where singleton = true;

  return jsonb_build_object(
    'mode', jsonb_build_object(
      'safe_mode', coalesce(v_until > now(), false),
      'until', case when v_until > now() then v_until else null end
    ),
    'incidents', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id,
        'target_user_id', i.target_user_id,
        'risk_score', i.risk_score,
        'reason', i.reason,
        'recommendation', i.recommendation,
        'status', i.status,
        'created_at', i.created_at,
        'public_approved_at', i.public_approved_at,
        'chat', coalesce((
          select jsonb_agg(jsonb_build_object(
            'sender_role', m.sender_role,
            'content', m.content,
            'created_at', m.created_at
          ) order by m.created_at)
          from private.pv_emergency_chat_messages m
          where m.incident_id = i.id
        ), '[]'::jsonb)
      ) order by i.created_at desc)
      from private.pv_emergency_incidents i
      where i.created_at > now() - interval '30 days'
    ), '[]'::jsonb)
  );
end;
$function$;

revoke all on function public.pv_emergency_admin_dashboard() from public, anon;
grant execute on function public.pv_emergency_admin_dashboard() to authenticated;
