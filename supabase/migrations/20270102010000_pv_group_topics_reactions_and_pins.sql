-- PlayVault group topics, reactions, pinned messages and scoped admin permissions.
-- Existing group/message rows are preserved. New writes remain server-authorized.
begin;

create table if not exists public.pv_group_topics (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.pv_groups(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 50),
  icon text not null default '💬' check (char_length(icon) between 1 and 8),
  position integer not null default 0 check (position between 0 and 10000),
  is_closed boolean not null default false,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (group_id, id)
);
create index if not exists pv_group_topics_order_idx
  on public.pv_group_topics(group_id, position, created_at, id);

alter table public.pv_group_messages
  add column if not exists topic_id uuid references public.pv_group_topics(id) on delete set null;
create index if not exists pv_group_messages_topic_page_idx
  on public.pv_group_messages(group_id, topic_id, created_at desc, id desc);

create table if not exists public.pv_group_message_reactions (
  group_id uuid not null references public.pv_groups(id) on delete cascade,
  message_id uuid not null references public.pv_group_messages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null check (emoji in ('👍','❤️','😂','🔥','🎮','👏','😮','😢')),
  created_at timestamptz not null default now(),
  primary key(message_id, user_id, emoji)
);
create index if not exists pv_group_message_reactions_group_idx
  on public.pv_group_message_reactions(group_id, message_id, emoji);

create table if not exists public.pv_group_pinned_messages (
  group_id uuid not null references public.pv_groups(id) on delete cascade,
  message_id uuid not null references public.pv_group_messages(id) on delete cascade,
  pinned_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  primary key(group_id, message_id)
);
create index if not exists pv_group_pins_recent_idx
  on public.pv_group_pinned_messages(group_id, created_at desc);

create table if not exists public.pv_group_admin_permissions (
  group_id uuid not null references public.pv_groups(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  permissions jsonb not null default '{}'::jsonb
    check (jsonb_typeof(permissions) = 'object'),
  updated_by uuid not null references auth.users(id) on delete restrict,
  updated_at timestamptz not null default now(),
  primary key(group_id, user_id)
);

alter table public.pv_group_topics enable row level security;
alter table public.pv_group_message_reactions enable row level security;
alter table public.pv_group_pinned_messages enable row level security;
alter table public.pv_group_admin_permissions enable row level security;

revoke all on public.pv_group_topics, public.pv_group_message_reactions,
  public.pv_group_pinned_messages, public.pv_group_admin_permissions
from public, anon, authenticated;
grant select on public.pv_group_topics, public.pv_group_message_reactions,
  public.pv_group_pinned_messages, public.pv_group_admin_permissions to authenticated;

drop policy if exists pv_group_topics_member_read on public.pv_group_topics;
create policy pv_group_topics_member_read on public.pv_group_topics
for select to authenticated using (private.pv_group_is_member(group_id));

drop policy if exists pv_group_reactions_member_read on public.pv_group_message_reactions;
create policy pv_group_reactions_member_read on public.pv_group_message_reactions
for select to authenticated using (private.pv_group_is_member(group_id));

drop policy if exists pv_group_pins_member_read on public.pv_group_pinned_messages;
create policy pv_group_pins_member_read on public.pv_group_pinned_messages
for select to authenticated using (private.pv_group_is_member(group_id));

drop policy if exists pv_group_admin_permissions_scoped_read on public.pv_group_admin_permissions;
create policy pv_group_admin_permissions_scoped_read on public.pv_group_admin_permissions
for select to authenticated using (
  user_id = (select auth.uid())
  or exists (select 1 from public.pv_groups g where g.id=group_id and g.owner_id=(select auth.uid()))
);

create or replace function private.pv_group_has_permission(p_group_id uuid, p_permission text)
returns boolean language sql stable security definer set search_path=''
as $$
  select auth.uid() is not null
    and private.pv_group_is_member(p_group_id)
    and p_permission in ('manage_topics','pin_messages','delete_messages','manage_members','invite_members','manage_settings','restrict_members')
    and (
      exists(select 1 from public.pv_groups g where g.id=p_group_id and g.owner_id=auth.uid())
      or exists(
        select 1 from public.pv_group_members m
        join public.pv_group_admin_permissions p on p.group_id=m.group_id and p.user_id=m.user_id
        where m.group_id=p_group_id and m.user_id=auth.uid() and m.role='admin'
          and coalesce((p.permissions ->> p_permission)::boolean,false)
      )
    );
$$;
revoke all on function private.pv_group_has_permission(uuid,text) from public,anon,authenticated;
grant execute on function private.pv_group_has_permission(uuid,text) to authenticated;

create or replace function public.pv_group_set_admin_permissions(
  p_group_id uuid, p_user_id uuid, p_permissions jsonb
) returns boolean language plpgsql security definer set search_path=''
as $$
declare v_owner uuid; v_key text;
begin
  select owner_id into v_owner from public.pv_groups where id=p_group_id and is_active;
  if not found or auth.uid()<>v_owner or not private.pv_channel_actor_allowed() then
    raise exception 'فقط مالک گروه می‌تواند دسترسی مدیران را تغییر دهد.' using errcode='42501';
  end if;
  if not exists(select 1 from public.pv_group_members where group_id=p_group_id and user_id=p_user_id and role='admin') then
    raise exception 'کاربر انتخاب‌شده مدیر این گروه نیست.';
  end if;
  if jsonb_typeof(p_permissions) <> 'object' then raise exception 'ساختار دسترسی‌ها معتبر نیست.'; end if;
  for v_key in select jsonb_object_keys(p_permissions) loop
    if v_key not in ('manage_topics','pin_messages','delete_messages','manage_members','invite_members','manage_settings','restrict_members')
       or jsonb_typeof(p_permissions->v_key) <> 'boolean' then
      raise exception 'یکی از مجوزهای انتخاب‌شده معتبر نیست.';
    end if;
  end loop;
  insert into public.pv_group_admin_permissions(group_id,user_id,permissions,updated_by)
  values(p_group_id,p_user_id,p_permissions,auth.uid())
  on conflict(group_id,user_id) do update
    set permissions=excluded.permissions,updated_by=excluded.updated_by,updated_at=now();
  insert into public.pv_group_audit_log(group_id,actor_id,action,details)
  values(p_group_id,auth.uid(),'admin_permissions_changed',
    jsonb_build_object('target_user',p_user_id,'permissions',p_permissions));
  return true;
end;
$$;

create or replace function public.pv_group_remove_member(p_group_id uuid,p_user_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $pv$
declare v_owner uuid;
begin
  select owner_id into v_owner from public.pv_groups where id=p_group_id and is_active;
  if not found or not private.pv_group_has_permission(p_group_id,'manage_members') then
    raise exception 'اجازه مدیریت اعضای این گروه را نداری.' using errcode='42501';
  end if;
  if p_user_id=v_owner or p_user_id=auth.uid() then
    raise exception 'مالک را نمی‌توان حذف کرد؛ برای خروج از گروه از گزینه خروج استفاده کن.';
  end if;
  delete from public.pv_group_members where group_id=p_group_id and user_id=p_user_id;
  if not found then raise exception 'عضو موردنظر پیدا نشد.'; end if;
  insert into public.pv_group_audit_log(group_id,actor_id,action,details)
  values(p_group_id,auth.uid(),'member_removed',jsonb_build_object('target_user',p_user_id));
  return true;
end;
$pv$;

create or replace function public.pv_group_topics_list(p_group_id uuid)
returns table(id uuid,title text,icon text,position integer,is_closed boolean,created_at timestamptz)
language sql stable security definer set search_path=''
as $$
  select t.id,t.title,t.icon,t.position,t.is_closed,t.created_at
  from public.pv_group_topics t
  where t.group_id=p_group_id and private.pv_group_is_member(p_group_id)
  order by t.position,t.created_at,t.id;
$$;

create or replace function public.pv_group_topic_create(
  p_group_id uuid,p_title text,p_icon text default '💬'
) returns uuid language plpgsql security definer set search_path=''
as $$
declare v_id uuid; v_title text:=btrim(coalesce(p_title,'')); v_icon text:=coalesce(nullif(p_icon,''),'💬');
begin
  if not private.pv_group_has_permission(p_group_id,'manage_topics') then
    raise exception 'اجازه مدیریت موضوعات این گروه را نداری.' using errcode='42501';
  end if;
  if char_length(v_title) not between 1 and 50 or char_length(v_icon)>8 then
    raise exception 'نام یا نماد موضوع معتبر نیست.';
  end if;
  if (select count(*) from public.pv_group_topics where group_id=p_group_id)>=50 then
    raise exception 'حداکثر ۵۰ موضوع برای هر گروه مجاز است.';
  end if;
  insert into public.pv_group_topics(group_id,title,icon,position,created_by)
  values(p_group_id,v_title,v_icon,
    coalesce((select max(position)+1 from public.pv_group_topics where group_id=p_group_id),0),auth.uid())
  returning id into v_id;
  insert into public.pv_group_audit_log(group_id,actor_id,action,details)
  values(p_group_id,auth.uid(),'topic_created',jsonb_build_object('topic_id',v_id,'title',v_title));
  return v_id;
end;
$$;

create or replace function public.pv_group_topic_update(
  p_topic_id uuid,p_title text,p_icon text,p_is_closed boolean
) returns boolean language plpgsql security definer set search_path=''
as $$
declare v_group uuid;
begin
  select group_id into v_group from public.pv_group_topics where id=p_topic_id;
  if not found or not private.pv_group_has_permission(v_group,'manage_topics') then
    raise exception 'اجازه ویرایش این موضوع را نداری.' using errcode='42501';
  end if;
  if char_length(btrim(coalesce(p_title,''))) not between 1 and 50
     or char_length(coalesce(p_icon,''))>8 then raise exception 'عنوان یا نماد موضوع معتبر نیست.'; end if;
  update public.pv_group_topics set title=btrim(p_title),icon=coalesce(nullif(p_icon,''),'💬'),
    is_closed=coalesce(p_is_closed,false),updated_at=now() where id=p_topic_id;
  insert into public.pv_group_audit_log(group_id,actor_id,action,details)
  values(v_group,auth.uid(),'topic_updated',jsonb_build_object('topic_id',p_topic_id,'closed',coalesce(p_is_closed,false)));
  return true;
end;
$$;

create or replace function public.pv_group_send_message_in_topic(
  p_group_id uuid,p_topic_id uuid,p_body text
) returns uuid language plpgsql security definer set search_path=''
as $$
declare v_id uuid; v_body text:=btrim(coalesce(p_body,''));
begin
  if not private.pv_group_is_member(p_group_id) then raise exception 'ابتدا عضو گروه شو.' using errcode='42501'; end if;
  if p_topic_id is not null and not exists(
    select 1 from public.pv_group_topics t where t.id=p_topic_id and t.group_id=p_group_id and not t.is_closed
  ) then raise exception 'موضوع انتخاب‌شده بسته یا نامعتبر است.'; end if;
  if char_length(v_body) not between 1 and 4000 then raise exception 'پیام باید ۱ تا ۴۰۰۰ نویسه باشد.'; end if;
  if (select count(*) from public.pv_group_messages where user_id=auth.uid() and created_at>now()-interval '1 minute')>=20 then
    raise exception 'برای جلوگیری از هرزنامه کمی بعد دوباره تلاش کن.';
  end if;
  insert into public.pv_group_messages(group_id,topic_id,user_id,body)
  values(p_group_id,p_topic_id,auth.uid(),v_body) returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.pv_group_topic_messages_page(
  p_group_id uuid,p_topic_id uuid default null,p_before timestamptz default null,
  p_before_id uuid default null,p_limit integer default 40
) returns table(id uuid,user_id uuid,body text,created_at timestamptz,edited_at timestamptz,topic_id uuid)
language sql stable security definer set search_path=''
as $$
  select m.id,m.user_id,m.body,m.created_at,m.edited_at,m.topic_id
  from public.pv_group_messages m
  where m.group_id=p_group_id and m.topic_id is not distinct from p_topic_id
    and private.pv_group_is_member(p_group_id)
    and (p_before is null or (m.created_at,m.id)<(p_before,p_before_id))
  order by m.created_at desc,m.id desc
  limit greatest(1,least(coalesce(p_limit,40),100));
$$;

create or replace function public.pv_group_message_toggle_reaction(p_message_id uuid,p_emoji text)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_group uuid; v_removed boolean:=false;
begin
  select group_id into v_group from public.pv_group_messages where id=p_message_id;
  if not found or not private.pv_group_is_member(v_group) then
    raise exception 'پیام یا عضویت گروه معتبر نیست.' using errcode='42501';
  end if;
  if p_emoji not in ('👍','❤️','😂','🔥','🎮','👏','😮','😢') then raise exception 'واکنش مجاز نیست.'; end if;
  delete from public.pv_group_message_reactions
  where message_id=p_message_id and user_id=auth.uid() and emoji=p_emoji
  returning true into v_removed;
  if coalesce(v_removed,false) then return false; end if;
  insert into public.pv_group_message_reactions(group_id,message_id,user_id,emoji)
  values(v_group,p_message_id,auth.uid(),p_emoji);
  return true;
end;
$$;

create or replace function public.pv_group_message_reactions_list(p_message_id uuid)
returns table(emoji text,reaction_count bigint,reacted_by_me boolean)
language sql stable security definer set search_path=''
as $$
  select r.emoji,count(*)::bigint,
    bool_or(r.user_id=auth.uid())
  from public.pv_group_message_reactions r
  where r.message_id=p_message_id
    and exists(select 1 from public.pv_group_messages m where m.id=p_message_id and private.pv_group_is_member(m.group_id))
  group by r.emoji order by count(*) desc,r.emoji;
$$;

create or replace function public.pv_group_pin_message(p_message_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_group uuid;
begin
  select group_id into v_group from public.pv_group_messages where id=p_message_id;
  if not found or not private.pv_group_has_permission(v_group,'pin_messages') then
    raise exception 'اجازه سنجاق‌کردن پیام را نداری.' using errcode='42501';
  end if;
  insert into public.pv_group_pinned_messages(group_id,message_id,pinned_by)
  values(v_group,p_message_id,auth.uid()) on conflict(group_id,message_id) do nothing;
  insert into public.pv_group_audit_log(group_id,actor_id,action,details)
  values(v_group,auth.uid(),'message_pinned',jsonb_build_object('message_id',p_message_id));
  return true;
end;
$$;

create or replace function public.pv_group_unpin_message(p_message_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_group uuid;
begin
  select group_id into v_group from public.pv_group_messages where id=p_message_id;
  if not found or not private.pv_group_has_permission(v_group,'pin_messages') then
    raise exception 'اجازه برداشتن سنجاق پیام را نداری.' using errcode='42501';
  end if;
  delete from public.pv_group_pinned_messages where group_id=v_group and message_id=p_message_id;
  insert into public.pv_group_audit_log(group_id,actor_id,action,details)
  values(v_group,auth.uid(),'message_unpinned',jsonb_build_object('message_id',p_message_id));
  return true;
end;
$$;

create or replace function public.pv_group_pinned_messages(p_group_id uuid)
returns table(message_id uuid,user_id uuid,body text,created_at timestamptz,pinned_by uuid,pinned_at timestamptz)
language sql stable security definer set search_path=''
as $$
  select m.id,m.user_id,m.body,m.created_at,p.pinned_by,p.created_at
  from public.pv_group_pinned_messages p
  join public.pv_group_messages m on m.id=p.message_id
  where p.group_id=p_group_id and private.pv_group_is_member(p_group_id)
  order by p.created_at desc limit 50;
$$;

create or replace function public.pv_group_message_reactions_page(p_group_id uuid,p_message_ids uuid[])
returns table(message_id uuid,emoji text,reaction_count bigint,reacted_by_me boolean)
language sql stable security definer set search_path=''
as $pv$
  select r.message_id,r.emoji,count(*)::bigint,bool_or(r.user_id=auth.uid())
  from public.pv_group_message_reactions r
  where r.group_id=p_group_id
    and r.message_id=any(coalesce(p_message_ids,'{}'::uuid[]))
    and coalesce(cardinality(p_message_ids),0) between 1 and 100
    and private.pv_group_is_member(p_group_id)
  group by r.message_id,r.emoji;
$pv$;

revoke all on function public.pv_group_remove_member(uuid,uuid),\n  public.pv_group_topics_list(uuid),
  public.pv_group_topic_create(uuid,text,text),
  public.pv_group_topic_update(uuid,text,text,boolean),
  public.pv_group_send_message_in_topic(uuid,uuid,text),
  public.pv_group_topic_messages_page(uuid,uuid,timestamptz,uuid,integer),
  public.pv_group_message_toggle_reaction(uuid,text),
  public.pv_group_message_reactions_list(uuid),
  public.pv_group_message_reactions_page(uuid,uuid[]),
  public.pv_group_pin_message(uuid),
  public.pv_group_unpin_message(uuid),
  public.pv_group_pinned_messages(uuid),
  public.pv_group_set_admin_permissions(uuid,uuid,jsonb)
from public,anon;
grant execute on function public.pv_group_remove_member(uuid,uuid),\n  public.pv_group_topics_list(uuid),
  public.pv_group_topic_create(uuid,text,text),
  public.pv_group_topic_update(uuid,text,text,boolean),
  public.pv_group_send_message_in_topic(uuid,uuid,text),
  public.pv_group_topic_messages_page(uuid,uuid,timestamptz,uuid,integer),
  public.pv_group_message_toggle_reaction(uuid,text),
  public.pv_group_message_reactions_list(uuid),
  public.pv_group_message_reactions_page(uuid,uuid[]),
  public.pv_group_pin_message(uuid),
  public.pv_group_unpin_message(uuid),
  public.pv_group_pinned_messages(uuid),
  public.pv_group_set_admin_permissions(uuid,uuid,jsonb)
to authenticated;

commit;
