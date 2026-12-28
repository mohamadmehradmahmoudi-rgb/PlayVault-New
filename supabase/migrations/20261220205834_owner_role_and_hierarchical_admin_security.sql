
create table if not exists public.pv22_owners (
  user_id uuid primary key references auth.users(id) on delete cascade,
  singleton boolean not null default true unique check (singleton),
  created_at timestamptz not null default now(),
  granted_by uuid references auth.users(id)
);
alter table public.pv22_owners enable row level security;
revoke all on table public.pv22_owners from public, anon, authenticated;

insert into public.pv22_owners(user_id, granted_by)
values ('db85d083-7359-4166-8916-a9237345dc58'::uuid, 'db85d083-7359-4166-8916-a9237345dc58'::uuid)
on conflict (user_id) do nothing;

create or replace function public.pv22_is_owner()
returns boolean language sql stable security definer
set search_path = pg_catalog
as $$
  select exists (select 1 from public.pv22_owners o where o.user_id = auth.uid());
$$;

create or replace function public.pv22_my_role()
returns text language sql stable security definer
set search_path = pg_catalog
as $$
  select case
    when exists (select 1 from public.pv22_owners o where o.user_id = auth.uid()) then 'owner'
    when exists (select 1 from public.pv22_admins a where a.user_id = auth.uid()) then 'admin'
    else 'user'
  end;
$$;

create or replace function public.pv22_is_admin()
returns boolean language sql stable security definer
set search_path = pg_catalog
as $$
  select public.pv22_my_role() in ('owner','admin');
$$;

create or replace function public.pv22_owner_set_admin(p_user_id uuid, p_enabled boolean)
returns boolean language plpgsql security definer
set search_path = pg_catalog
as $$
declare v_action text;
begin
  if auth.uid() is null or not public.pv22_is_owner() then
    raise exception 'فقط مالک می‌تواند مدیر تعیین یا عزل کند.';
  end if;
  if p_user_id is null or p_user_id = auth.uid() then
    raise exception 'شناسه حساب هدف معتبر نیست.';
  end if;
  if not exists (select 1 from auth.users u where u.id = p_user_id) then
    raise exception 'حساب کاربر پیدا نشد.';
  end if;
  if exists (select 1 from public.pv22_owners o where o.user_id = p_user_id) then
    raise exception 'نقش مالک قابل تغییر از بخش مدیران نیست.';
  end if;
  if p_enabled then
    insert into public.pv22_admins(user_id) values (p_user_id)
    on conflict (user_id) do nothing;
    v_action := 'admin_granted';
  else
    delete from public.pv22_admins where user_id = p_user_id;
    v_action := 'admin_revoked';
  end if;
  insert into public.pv22_admin_audit_log(admin_id,action,target_user_id,target_type,target_id,reason,details)
  values (auth.uid(),v_action,p_user_id,'admin_role',p_user_id::text,null,
          jsonb_build_object('performed_by_role','owner','enabled',p_enabled));
  return true;
end;
$$;

create or replace function public.pv22_admin_apply_sanction(
  p_user_id uuid, p_action text, p_reason text, p_duration_hours integer default null
)
returns uuid language plpgsql security definer
set search_path = pg_catalog
as $$
declare v_id uuid; v_expires timestamptz; v_title text; v_body text;
begin
  if auth.uid() is null or coalesce(auth.jwt()->>'aal','aal1') <> 'aal2'
     or not public.pv22_is_admin() then
    raise exception 'دسترسی مدیر تأیید نشد.';
  end if;
  if public.pv22_is_owner() then
    raise exception 'مالک باید از عملیات مالک استفاده کند.';
  end if;
  if p_user_id is null or p_user_id=auth.uid() then
    raise exception 'حساب هدف معتبر نیست.';
  end if;
  if exists (select 1 from public.pv22_owners o where o.user_id=p_user_id)
     or exists (select 1 from public.pv22_admins a where a.user_id=p_user_id) then
    raise exception 'مدیران اجازه اعمال محدودیت روی مدیر یا مالک را ندارند.';
  end if;
  if p_action not in ('warning','ban','unban') then
    raise exception 'نوع اقدام پشتیبانی نمی‌شود.';
  end if;
  if length(btrim(coalesce(p_reason,''))) not between 5 and 500 then
    raise exception 'دلیل باید بین ۵ تا ۵۰۰ نویسه باشد.';
  end if;
  if not exists (select 1 from auth.users u where u.id=p_user_id) then
    raise exception 'حساب کاربر پیدا نشد.';
  end if;
  if p_action='ban' then
    if p_duration_hours is not null and p_duration_hours not between 1 and 8760 then
      raise exception 'مدت محرومیت باید بین ۱ تا ۸۷۶۰ ساعت باشد.';
    end if;
    v_expires := case when p_duration_hours is null then null else now()+make_interval(hours=>p_duration_hours) end;
    v_title := 'محدودیت حساب PlayVault';
    v_body := 'حساب شما به دلیل نقض قوانین محدود شده است. دلیل: '||btrim(p_reason);
  elsif p_action='unban' then
    v_expires := null; v_title := 'رفع محدودیت PlayVault';
    v_body := 'محدودیت حساب شما برداشته شد. توضیح: '||btrim(p_reason);
  else
    v_expires := null; v_title := 'اخطار از طرف مدیریت PlayVault';
    v_body := 'یک اخطار مدیریتی برای حساب شما ثبت شده است. دلیل: '||btrim(p_reason);
  end if;
  insert into public.pv22_user_sanctions(user_id,action,reason,created_by,expires_at,details)
  values(p_user_id,p_action,btrim(p_reason),auth.uid(),v_expires,
         jsonb_build_object('source','admin_panel','duration_hours',p_duration_hours))
  returning id into v_id;
  insert into public.pv21_notifications(user_id,title,body) values(p_user_id,v_title,left(v_body,1000));
  insert into public.pv22_admin_audit_log(admin_id,action,target_user_id,target_type,target_id,reason,details)
  values(auth.uid(),'user_'||p_action,p_user_id,'user_sanction',v_id::text,btrim(p_reason),
         jsonb_build_object('expires_at',v_expires,'duration_hours',p_duration_hours,'performed_by_role','admin'));
  return v_id;
end;
$$;

create or replace function public.pv22_owner_apply_sanction(
  p_user_id uuid, p_action text, p_reason text default null, p_duration_hours integer default null
)
returns uuid language plpgsql security definer
set search_path = pg_catalog
as $$
declare v_id uuid; v_expires timestamptz; v_title text; v_body text; v_reason text;
begin
  if auth.uid() is null or not public.pv22_is_owner() then
    raise exception 'فقط مالک اجازه این عملیات را دارد.';
  end if;
  if p_user_id is null or p_user_id=auth.uid() then
    raise exception 'حساب هدف معتبر نیست.';
  end if;
  if p_action not in ('warning','ban','unban') then
    raise exception 'نوع اقدام پشتیبانی نمی‌شود.';
  end if;
  if p_duration_hours is not null and p_duration_hours not between 1 and 8760 then
    raise exception 'مدت محرومیت باید بین ۱ تا ۸۷۶۰ ساعت باشد.';
  end if;
  if not exists (select 1 from auth.users u where u.id=p_user_id) then
    raise exception 'حساب کاربر پیدا نشد.';
  end if;
  v_reason := coalesce(nullif(btrim(coalesce(p_reason,'')),''),'اقدام مالک بدون توضیح');
  v_expires := case when p_action='ban' and p_duration_hours is not null
                    then now()+make_interval(hours=>p_duration_hours) else null end;
  v_title := case p_action when 'ban' then 'محدودیت حساب PlayVault'
                           when 'unban' then 'رفع محدودیت PlayVault'
                           else 'اخطار از طرف مالک PlayVault' end;
  v_body := case p_action when 'ban' then 'مالک حساب شما را محدود کرده است.'
                          when 'unban' then 'مالک محدودیت حساب شما را برداشته است.'
                          else 'یک اخطار از طرف مالک برای حساب شما ثبت شده است.' end;
  insert into public.pv22_user_sanctions(user_id,action,reason,created_by,expires_at,details)
  values(p_user_id,p_action,v_reason,auth.uid(),v_expires,
         jsonb_build_object('source','owner_panel','reason_supplied',nullif(btrim(coalesce(p_reason,'')),'') is not null,
                            'duration_hours',p_duration_hours))
  returning id into v_id;
  insert into public.pv21_notifications(user_id,title,body) values(p_user_id,v_title,v_body);
  insert into public.pv22_admin_audit_log(admin_id,action,target_user_id,target_type,target_id,reason,details)
  values(auth.uid(),'owner_user_'||p_action,p_user_id,'user_sanction',v_id::text,
         nullif(btrim(coalesce(p_reason,'')),''),
         jsonb_build_object('performed_by_role','owner','expires_at',v_expires,'duration_hours',p_duration_hours));
  return v_id;
end;
$$;

revoke all on function public.pv22_is_owner() from public, anon;
revoke all on function public.pv22_my_role() from public, anon;
revoke all on function public.pv22_is_admin() from public, anon;
revoke all on function public.pv22_owner_set_admin(uuid,boolean) from public, anon;
revoke all on function public.pv22_owner_apply_sanction(uuid,text,text,integer) from public, anon;
revoke all on function public.pv22_admin_apply_sanction(uuid,text,text,integer) from public, anon;
grant execute on function public.pv22_is_owner() to authenticated;
grant execute on function public.pv22_my_role() to authenticated;
grant execute on function public.pv22_is_admin() to authenticated;
grant execute on function public.pv22_owner_set_admin(uuid,boolean) to authenticated;
grant execute on function public.pv22_owner_apply_sanction(uuid,text,text,integer) to authenticated;
grant execute on function public.pv22_admin_apply_sanction(uuid,text,text,integer) to authenticated;
