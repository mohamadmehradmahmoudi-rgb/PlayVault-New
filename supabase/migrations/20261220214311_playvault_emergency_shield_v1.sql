
create schema if not exists private;

create table if not exists private.pv_emergency_state (
  singleton boolean primary key default true check (singleton),
  safe_mode_until timestamptz,
  activated_at timestamptz,
  activated_by uuid references auth.users(id),
  activation_reason text,
  updated_at timestamptz not null default now()
);
insert into private.pv_emergency_state(singleton) values (true) on conflict (singleton) do nothing;

create table if not exists private.pv_emergency_incidents (
  id uuid primary key default gen_random_uuid(),
  target_user_id uuid references auth.users(id),
  risk_score integer not null check (risk_score between 0 and 100),
  reason text not null,
  recommendation text not null default '',
  evidence jsonb not null default '{}'::jsonb,
  status text not null default 'active' check (status in ('active','acknowledged','resolved')),
  created_at timestamptz not null default now(),
  acknowledged_at timestamptz,
  public_approved_at timestamptz,
  safe_mode_activated_at timestamptz
);
create index if not exists pv_emergency_incidents_target_created_idx
  on private.pv_emergency_incidents(target_user_id, created_at desc);

create table if not exists private.pv_emergency_chat_messages (
  id bigint generated always as identity primary key,
  incident_id uuid not null references private.pv_emergency_incidents(id) on delete cascade,
  sender_role text not null check (sender_role in ('user','assistant')),
  content text not null check (char_length(content) between 1 and 1500),
  created_at timestamptz not null default now()
);
create index if not exists pv_emergency_chat_incident_idx
  on private.pv_emergency_chat_messages(incident_id, created_at);

create table if not exists private.pv_emergency_audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id),
  action text not null,
  incident_id uuid references private.pv_emergency_incidents(id),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table private.pv_emergency_state enable row level security;
alter table private.pv_emergency_incidents enable row level security;
alter table private.pv_emergency_chat_messages enable row level security;
alter table private.pv_emergency_audit_log enable row level security;
revoke all on private.pv_emergency_state, private.pv_emergency_incidents,
  private.pv_emergency_chat_messages, private.pv_emergency_audit_log
  from anon, authenticated, public;

create or replace function private.pv_emergency_is_owner(p_user uuid default auth.uid())
returns boolean
language sql stable security definer
set search_path = pg_catalog, public
as $$
  select exists(select 1 from public.pv22_owners o where o.user_id = p_user);
$$;

create or replace function private.pv_emergency_is_admin(p_user uuid default auth.uid())
returns boolean
language sql stable security definer
set search_path = pg_catalog, public
as $$
  select exists(select 1 from public.pv22_admins a where a.user_id = p_user)
      or exists(select 1 from public.profiles p where p.id = p_user and p.role = 'admin');
$$;

create or replace function private.pv_emergency_access_allowed()
returns boolean
language plpgsql stable security definer
set search_path = pg_catalog, public, private
as $$
declare v_until timestamptz;
begin
  select safe_mode_until into v_until from private.pv_emergency_state where singleton = true;
  if v_until is null or v_until <= now() then return true; end if;
  return private.pv_emergency_is_owner(auth.uid());
end;
$$;

create or replace function public.pv_emergency_public_status()
returns jsonb
language plpgsql security definer
set search_path = pg_catalog, public, private
as $$
declare v_until timestamptz;
begin
  select safe_mode_until into v_until from private.pv_emergency_state where singleton = true;
  if v_until is not null and v_until <= now() then
    update private.pv_emergency_state
      set safe_mode_until = null, updated_at = now()
      where singleton = true and safe_mode_until <= now();
    v_until := null;
  end if;
  return jsonb_build_object('safe_mode', v_until is not null, 'until', v_until);
end;
$$;

create or replace function public.pv_emergency_my_alert()
returns jsonb
language plpgsql security definer
set search_path = pg_catalog, public, private
as $$
declare v_user uuid := auth.uid(); v_row record;
begin
  if v_user is null or private.pv_emergency_is_owner(v_user)
     or private.pv_emergency_is_admin(v_user) then return null; end if;
  select id, risk_score, reason, recommendation, created_at
    into v_row
    from private.pv_emergency_incidents
   where target_user_id = v_user and status = 'active' and risk_score >= 85
   order by created_at desc limit 1;
  if not found then return null; end if;
  return jsonb_build_object('id',v_row.id,'risk_score',v_row.risk_score,
    'reason',v_row.reason,'recommendation',v_row.recommendation,'created_at',v_row.created_at);
end;
$$;

create or replace function public.pv_emergency_acknowledge(p_incident_id uuid)
returns boolean
language plpgsql security definer
set search_path = pg_catalog, public, private
as $$
begin
  if auth.uid() is null or private.pv_emergency_is_owner(auth.uid())
     or private.pv_emergency_is_admin(auth.uid()) then return false; end if;
  update private.pv_emergency_incidents
     set status='acknowledged', acknowledged_at=now()
   where id=p_incident_id and target_user_id=auth.uid() and status='active';
  return found;
end;
$$;

create or replace function public.pv_emergency_chat_send(p_incident_id uuid, p_message text)
returns jsonb
language plpgsql security definer
set search_path = pg_catalog, public, private
as $$
declare v_user uuid := auth.uid(); v_reply text; v_name text;
begin
  if v_user is null or private.pv_emergency_is_owner(v_user)
     or private.pv_emergency_is_admin(v_user) then
    raise exception 'not_allowed';
  end if;
  if p_message is null or char_length(btrim(p_message)) not between 1 and 1500 then
    raise exception 'invalid_message';
  end if;
  if not exists(select 1 from private.pv_emergency_incidents
     where id=p_incident_id and target_user_id=v_user and status in ('active','acknowledged')) then
    raise exception 'incident_not_found';
  end if;
  insert into private.pv_emergency_chat_messages(incident_id,sender_role,content)
    values(p_incident_id,'user',left(btrim(p_message),1500));
  v_reply := 'ممنون که توضیح دادی. نگران نباش؛ فعلاً روی لینک‌ها یا پیام‌های مشکوک کلیک نکن و رمز یا کد ورودت را برای هیچ‌کس نفرست. لطفاً متن دقیق خطا یا کاری را که درست قبل از هشدار انجام دادی بنویس.';
  insert into private.pv_emergency_chat_messages(incident_id,sender_role,content)
    values(p_incident_id,'assistant',v_reply);
  insert into public.pv21_notifications(user_id,title,body,idempotency_key)
    select a.user_id,'🛡️ پاسخ کاربر به هشدار اضطراری',
      'کاربر هدف برای رخداد '||p_incident_id::text||' توضیح جدیدی ارسال کرد: '||left(btrim(p_message),700),
      'pv-emergency-chat:'||p_incident_id::text||':'||extract(epoch from clock_timestamp())::bigint::text||':'||a.user_id::text
    from (select user_id from public.pv22_owners union select user_id from public.pv22_admins) a;
  insert into private.pv_emergency_audit_log(actor_id,action,incident_id,details)
    values(v_user,'user_chat_message',p_incident_id,jsonb_build_object('message_length',char_length(p_message)));
  return jsonb_build_object('reply',v_reply);
end;
$$;

create or replace function public.pv_emergency_owner_dashboard()
returns jsonb
language plpgsql security definer
set search_path = pg_catalog, public, private
as $$
declare v_user uuid := auth.uid(); v_mode jsonb;
begin
  if v_user is null or not private.pv_emergency_is_owner(v_user) then
    raise exception 'owner_only';
  end if;
  v_mode := public.pv_emergency_public_status();
  return jsonb_build_object(
    'mode',v_mode,
    'incidents',coalesce((
      select jsonb_agg(jsonb_build_object(
        'id',i.id,'target_user_id',i.target_user_id,'risk_score',i.risk_score,
        'reason',i.reason,'recommendation',i.recommendation,'status',i.status,
        'created_at',i.created_at,'public_approved_at',i.public_approved_at,
        'chat',coalesce((select jsonb_agg(jsonb_build_object('sender_role',m.sender_role,'content',m.content,'created_at',m.created_at) order by m.created_at)
          from private.pv_emergency_chat_messages m where m.incident_id=i.id),'[]'::jsonb)
      ) order by i.created_at desc)
      from private.pv_emergency_incidents i
      where i.created_at > now()-interval '30 days'
    ),'[]'::jsonb)
  );
end;
$$;

create or replace function public.pv_emergency_approve_and_lockdown(p_incident_id uuid)
returns jsonb
language plpgsql security definer
set search_path = pg_catalog, public, private
as $$
declare v_user uuid := auth.uid(); v_count integer; v_until timestamptz := now()+interval '5 hours';
begin
  if v_user is null or not private.pv_emergency_is_owner(v_user) then raise exception 'owner_only'; end if;
  update private.pv_emergency_incidents
    set public_approved_at=coalesce(public_approved_at,now()),
        safe_mode_activated_at=coalesce(safe_mode_activated_at,now())
    where id=p_incident_id and risk_score>=85;
  if not found then raise exception 'incident_not_found'; end if;
  update private.pv_emergency_state set safe_mode_until=v_until,
    activated_at=now(), activated_by=v_user, activation_reason='owner_approved_incident:'||p_incident_id::text,
    updated_at=now() where singleton=true;
  insert into private.pv_emergency_audit_log(actor_id,action,incident_id,details)
    values(v_user,'owner_approved_and_safe_mode_enabled',p_incident_id,jsonb_build_object('safe_mode_until',v_until));
  insert into public.pv21_notifications(user_id,title,body,idempotency_key)
    select u.id,'🚨 هشدار امنیتی PlayVault',
      'یک رخداد امنیتی تأیید شد. سایت موقتاً در حالت امن قرار گرفته است؛ دسترسی کامل تا پایان بررسی فقط برای مالک فعال است.',
      'pv-emergency-public:'||p_incident_id::text||':'||u.id::text
    from auth.users u
    on conflict (idempotency_key) do nothing;
  return jsonb_build_object('ok',true,'safe_mode_until',v_until,'public_notice_sent',true);
end;
$$;

create or replace function public.pv_emergency_set_safe_mode(p_enabled boolean, p_reason text default 'owner_manual')
returns jsonb
language plpgsql security definer
set search_path = pg_catalog, public, private
as $$
declare v_user uuid := auth.uid(); v_until timestamptz;
begin
  if v_user is null or not private.pv_emergency_is_owner(v_user) then raise exception 'owner_only'; end if;
  if p_enabled then
    v_until := now()+interval '5 hours';
    update private.pv_emergency_state set safe_mode_until=v_until, activated_at=now(),
      activated_by=v_user, activation_reason=left(coalesce(p_reason,'owner_manual'),300),updated_at=now()
      where singleton=true;
  else
    v_until := null;
    update private.pv_emergency_state set safe_mode_until=null,updated_at=now() where singleton=true;
  end if;
  insert into private.pv_emergency_audit_log(actor_id,action,details)
    values(v_user,case when p_enabled then 'safe_mode_enabled' else 'safe_mode_disabled' end,
      jsonb_build_object('until',v_until,'reason',left(coalesce(p_reason,''),300)));
  if p_enabled then
    insert into public.pv21_notifications(user_id,title,body,idempotency_key)
      select u.id,'🛡️ PlayVault وارد حالت امن شد',
        'برای حفاظت از اطلاعات، دسترسی عمومی موقتاً محدود شده است. این وضعیت حداکثر پنج ساعت ادامه دارد.',
        'pv-emergency-safe-mode:'||to_char(date_trunc('minute',now()),'YYYYMMDDHH24MI')||':'||u.id::text
      from auth.users u
      on conflict (idempotency_key) do nothing;
  end if;
  return jsonb_build_object('ok',true,'safe_mode',p_enabled,'until',v_until);
end;
$$;

create or replace function private.pv_emergency_create_incident(
  p_target_user_id uuid, p_risk_score integer, p_reason text,
  p_recommendation text default '', p_evidence jsonb default '{}'::jsonb
) returns jsonb
language plpgsql security definer
set search_path = pg_catalog, public, private
as $$
declare v_id uuid; v_online boolean;
begin
  if p_risk_score < 85 or p_risk_score > 100 or p_reason is null or char_length(btrim(p_reason)) not between 1 and 1200 then
    raise exception 'invalid_emergency_incident';
  end if;
  if p_target_user_id is not null then
    select exists(
      select 1 from public.pv246_presence p
      where p.user_id=p_target_user_id and p.last_seen_at > now()-interval '2 minutes'
    ) and not exists(select 1 from public.pv22_owners o where o.user_id=p_target_user_id)
      and not exists(select 1 from public.pv22_admins a where a.user_id=p_target_user_id)
      and not exists(select 1 from public.profiles pr where pr.id=p_target_user_id and pr.role='admin')
    into v_online;
  else
    v_online := false;
  end if;
  insert into private.pv_emergency_incidents(target_user_id,risk_score,reason,recommendation,evidence)
    values(case when v_online then p_target_user_id else null end,p_risk_score,
      left(btrim(p_reason),1200),left(coalesce(p_recommendation,''),1200),
      case when jsonb_typeof(p_evidence)='object' then p_evidence else '{}'::jsonb end)
    returning id into v_id;
  insert into public.pv21_notifications(user_id,title,body,idempotency_key)
    select a.user_id,'🚨 هشدار امنیتی اضطراری',
      'رخداد با امتیاز خطر '||p_risk_score::text||'٪ ثبت شد. '||left(btrim(p_reason),500),
      'pv-emergency-admin:'||v_id::text||':'||a.user_id::text
    from (select user_id from public.pv22_owners union select user_id from public.pv22_admins) a
    on conflict (idempotency_key) do nothing;
  insert into private.pv_emergency_audit_log(action,incident_id,details)
    values('high_risk_incident_created',v_id,jsonb_build_object('risk_score',p_risk_score,'target_online',v_online));
  return jsonb_build_object('ok',true,'incident_id',v_id,'target_alert_enabled',v_online);
end;
$$;

revoke all on function private.pv_emergency_create_incident(uuid,integer,text,text,jsonb) from public, anon, authenticated;
grant execute on function private.pv_emergency_create_incident(uuid,integer,text,text,jsonb) to service_role;
grant usage on schema private to anon, authenticated;
grant execute on function private.pv_emergency_access_allowed() to anon, authenticated;
grant execute on function public.pv_emergency_public_status() to anon, authenticated;
grant execute on function public.pv_emergency_my_alert() to authenticated;
grant execute on function public.pv_emergency_acknowledge(uuid) to authenticated;
grant execute on function public.pv_emergency_chat_send(uuid,text) to authenticated;
grant execute on function public.pv_emergency_owner_dashboard() to authenticated;
grant execute on function public.pv_emergency_approve_and_lockdown(uuid) to authenticated;
grant execute on function public.pv_emergency_set_safe_mode(boolean,text) to authenticated;

do $$
declare r record;
begin
  for r in
    select c.relname, c.relrowsecurity
    from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname='public' and c.relkind='r'
      and c.relname not in ('schema_migrations')
  loop
    if not r.relrowsecurity then
      execute format('alter table public.%I enable row level security',r.relname);
      execute format('create policy pv_emergency_normal_access on public.%I as permissive for all to anon, authenticated using (true) with check (true)',r.relname);
    end if;
    if not exists(select 1 from pg_policies where schemaname='public' and tablename=r.relname and policyname='pv_emergency_owner_only_safe_mode') then
      execute format('create policy pv_emergency_owner_only_safe_mode on public.%I as restrictive for all to anon, authenticated using ((select private.pv_emergency_access_allowed())) with check ((select private.pv_emergency_access_allowed()))',r.relname);
    end if;
  end loop;
end $$;
