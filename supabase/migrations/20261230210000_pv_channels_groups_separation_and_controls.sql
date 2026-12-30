-- Separate broadcast channels from member-owned chat groups.
-- All privileged writes are server-authorized; no client-side role flags are trusted.

alter table public.pv_channels
  add column if not exists visibility text not null default 'public'
    check (visibility in ('public','private')),
  add column if not exists category text not null default 'general'
    check (category in ('general','news','games','support','events','other')),
  add column if not exists avatar_path text,
  add column if not exists cover_path text,
  add column if not exists verified_at timestamptz,
  add column if not exists verified_by uuid references auth.users(id) on delete set null;

create index if not exists pv_channels_discovery_idx
  on public.pv_channels(category,visibility,created_at desc) where is_active;


-- Deliver channel posts into the existing in-app notification center, respecting per-user preferences.
create or replace function private.pv_channel_notify_subscribers()
returns trigger language plpgsql security definer set search_path=pg_catalog,public,private
as $$
declare v_title text;
begin
 select c.title into v_title from public.pv_channels c where c.id=new.channel_id and c.is_active;
 if v_title is null then return new; end if;
 insert into public.pv21_notifications(user_id,title,body,idempotency_key)
 select s.user_id,'پست جدید در کانال «'||left(v_title,60)||'»',
  left(coalesce(new.body,'پست جدید'),140),
  'channel:'||new.channel_id::text||':'||new.id::text||':'||s.user_id::text
 from public.pv_channel_subscribers s
 left join public.pv_channel_notification_preferences pref
  on pref.channel_id=s.channel_id and pref.user_id=s.user_id
 where s.channel_id=new.channel_id and s.user_id<>new.author_id
  and coalesce(pref.notifications_enabled,true)
 on conflict(idempotency_key) do nothing;
 return new;
end; $$;
revoke all on function private.pv_channel_notify_subscribers() from public,anon,authenticated;
drop trigger if exists pv_channel_notify_subscribers_after_post on public.pv_channel_posts;
create trigger pv_channel_notify_subscribers_after_post
after insert on public.pv_channel_posts
for each row execute function private.pv_channel_notify_subscribers();

create table if not exists public.pv_channel_invites (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.pv_channels(id) on delete cascade,
  token_hash text not null unique check(token_hash ~ '^[a-f0-9]{64}$'),
  created_by uuid not null references auth.users(id) on delete cascade,
  expires_at timestamptz,
  max_uses integer not null default 50 check(max_uses between 1 and 500),
  use_count integer not null default 0 check(use_count>=0),
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists pv_channel_invites_channel_idx on public.pv_channel_invites(channel_id,created_at desc);

create table if not exists public.pv_channel_scheduled_posts (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.pv_channels(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null check(char_length(btrim(body)) between 1 and 4000),
  publish_at timestamptz not null,
  status text not null default 'scheduled' check(status in ('scheduled','published','cancelled','failed')),
  published_post_id uuid references public.pv_channel_posts(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists pv_channel_scheduled_due_idx
  on public.pv_channel_scheduled_posts(publish_at,id) where status='scheduled';
create index if not exists pv_channel_scheduled_owner_idx
  on public.pv_channel_scheduled_posts(channel_id,author_id,created_at desc);

create table if not exists public.pv_channel_media (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.pv_channels(id) on delete cascade,
  post_id uuid references public.pv_channel_posts(id) on delete cascade,
  uploaded_by uuid not null references auth.users(id) on delete cascade,
  bucket_id text not null default 'pv-channel-media' check(bucket_id='pv-channel-media'),
  object_path text not null unique,
  mime_type text not null check(mime_type in ('image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','application/pdf','text/plain','application/zip')),
  byte_size bigint not null check(byte_size between 1 and 50000000),
  created_at timestamptz not null default now()
);
create index if not exists pv_channel_media_post_idx on public.pv_channel_media(post_id,created_at);

alter table public.pv_channel_invites enable row level security;
alter table public.pv_channel_scheduled_posts enable row level security;
alter table public.pv_channel_media enable row level security;
revoke all on table public.pv_channel_invites,public.pv_channel_scheduled_posts,public.pv_channel_media from public,anon,authenticated;
grant select,insert on table public.pv_channel_media to authenticated;
grant select on table public.pv_channel_scheduled_posts to authenticated;

drop policy if exists pv_channel_scheduled_read_manage on public.pv_channel_scheduled_posts;
create policy pv_channel_scheduled_read_manage on public.pv_channel_scheduled_posts
 for select to authenticated using(private.pv_channel_can_manage(channel_id));
drop policy if exists pv_channels_private_visibility on public.pv_channels;
create policy pv_channels_private_visibility on public.pv_channels as restrictive for select to authenticated
 using(visibility='public' or owner_id=(select auth.uid()) or private.pv_channel_can_manage(id)
  or exists(select 1 from public.pv_channel_subscribers s where s.channel_id=id and s.user_id=(select auth.uid())));
drop policy if exists pv_channel_media_read_authorized on public.pv_channel_media;
create policy pv_channel_media_read_authorized on public.pv_channel_media
 for select to authenticated using(private.pv_channel_can_read(channel_id));

create or replace function private.pv_channel_can_read(p_channel_id uuid)
returns boolean language sql stable security definer set search_path=''
as $$
 select private.pv_channel_actor_allowed() and exists(
   select 1 from public.pv_channels c
   where c.id=p_channel_id and c.is_active
     and (c.visibility='public'
       or c.owner_id=auth.uid()
       or exists(select 1 from public.pv_channel_admins a where a.channel_id=c.id and a.user_id=auth.uid())
       or exists(select 1 from public.pv_channel_subscribers s where s.channel_id=c.id and s.user_id=auth.uid()))
 );
$$;

create or replace function public.pv_channel_discover(
 p_search text default null,
 p_category text default null,
 p_after timestamptz default null,
 p_after_id uuid default null,
 p_limit integer default 30
)
returns table(id uuid,title text,description text,comments_enabled boolean,reactions_enabled boolean,category text,visibility text,owner_id uuid,
 subscriber_count bigint,is_subscribed boolean,is_owner boolean,can_manage boolean,
 latest_post_body text,latest_post_at timestamptz,created_at timestamptz,avatar_path text,cover_path text,verified boolean)
language sql stable security definer set search_path=''
as $$
 select c.id,c.title,c.description,c.comments_enabled,c.reactions_enabled,c.category,c.visibility,c.owner_id,
  (select count(*) from public.pv_channel_subscribers s where s.channel_id=c.id),
  exists(select 1 from public.pv_channel_subscribers s where s.channel_id=c.id and s.user_id=auth.uid()),
  c.owner_id=auth.uid(),private.pv_channel_can_manage(c.id),
  (select p.body from public.pv_channel_posts p where p.channel_id=c.id order by p.created_at desc limit 1),
  (select p.created_at from public.pv_channel_posts p where p.channel_id=c.id order by p.created_at desc limit 1),
  c.created_at,c.avatar_path,c.cover_path,c.verified_at is not null
 from public.pv_channels c
 where auth.uid() is not null and private.pv_channel_actor_allowed() and c.is_active
  and (c.visibility='public' or private.pv_channel_can_manage(c.id)
       or exists(select 1 from public.pv_channel_subscribers s where s.channel_id=c.id and s.user_id=auth.uid()))
  and (coalesce(p_search,'')='' or c.title ilike '%'||left(p_search,60)||'%' or c.description ilike '%'||left(p_search,60)||'%')
  and (coalesce(p_category,'')='' or c.category=p_category)
  and (p_after is null or (c.created_at,c.id)<(p_after,p_after_id))
 order by c.created_at desc,c.id desc
 limit greatest(1,least(coalesce(p_limit,30),50));
$$;

create or replace function public.pv_channel_list(p_search text default null)
returns table(id uuid,title text,description text,owner_id uuid,comments_enabled boolean,reactions_enabled boolean,subscriber_count bigint,is_subscribed boolean,is_owner boolean,can_manage boolean,latest_post_body text,latest_post_at timestamptz)
language sql stable security definer set search_path=''
as $$
 select d.id,d.title,d.description,d.owner_id,c.comments_enabled,c.reactions_enabled,d.subscriber_count,
  (d.is_subscribed or d.is_owner or d.can_manage),d.is_owner,d.can_manage,d.latest_post_body,d.latest_post_at
 from public.pv_channel_discover(p_search,null,null,null,50) d
 join public.pv_channels c on c.id=d.id;
$$;

create or replace function public.pv_channel_update_profile(
 p_channel_id uuid,p_category text,p_visibility text,p_avatar_path text default null,p_cover_path text default null
)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 if not private.pv_channel_actor_allowed() or not private.pv_channel_can_manage(p_channel_id) then
  raise exception 'دسترسی مدیریت کانال تأیید نشد.';
 end if;
 if p_category not in ('general','news','games','support','events','other')
    or p_visibility not in ('public','private') then raise exception 'دسته یا نوع کانال معتبر نیست.'; end if;
 if p_avatar_path is not null and p_avatar_path !~ ('^'||p_channel_id::text||'/'||auth.uid()::text||'/') then raise exception 'مسیر تصویر پروفایل معتبر نیست.'; end if;
 if p_cover_path is not null and p_cover_path !~ ('^'||p_channel_id::text||'/'||auth.uid()::text||'/') then raise exception 'مسیر کاور معتبر نیست.'; end if;
 update public.pv_channels set category=p_category,visibility=p_visibility,
  avatar_path=coalesce(p_avatar_path,avatar_path),cover_path=coalesce(p_cover_path,cover_path)
 where id=p_channel_id and is_active;
 return found;
end; $$;

create or replace function public.pv_channel_create_invite(
 p_channel_id uuid,p_expires_at timestamptz default null,p_max_uses integer default 50
)
returns text language plpgsql security definer set search_path=''
as $$
declare v_token text; v_hash text;
begin
 if not private.pv_channel_actor_allowed() or not private.pv_channel_can_manage(p_channel_id) then raise exception 'فقط مدیر کانال می‌تواند دعوت‌نامه بسازد.'; end if;
 if p_max_uses not between 1 and 500 or (p_expires_at is not null and p_expires_at<=now()) then raise exception 'تنظیمات دعوت‌نامه معتبر نیست.'; end if;
 v_token:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
 v_hash:=encode(extensions.digest(convert_to(v_token,'UTF8'),'sha256'),'hex');
 insert into public.pv_channel_invites(channel_id,token_hash,created_by,expires_at,max_uses)
 values(p_channel_id,v_hash,auth.uid(),p_expires_at,p_max_uses);
 return v_token;
end; $$;

create or replace function public.pv_channel_join_invite(p_token text)
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_channel uuid; v_invite uuid;
begin
 if auth.uid() is null or not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست.'; end if;
 if coalesce(length(p_token),0)<>64 or p_token !~ '^[a-f0-9]{64}$' then raise exception 'دعوت‌نامه معتبر نیست.'; end if;
 select i.channel_id,i.id into v_channel,v_invite
 from public.pv_channel_invites i join public.pv_channels c on c.id=i.channel_id
 where i.token_hash=encode(extensions.digest(convert_to(p_token,'UTF8'),'sha256'),'hex')
  and i.revoked_at is null and c.is_active
  and (i.expires_at is null or i.expires_at>now()) and i.use_count<i.max_uses
 for update of i;
 if not found then raise exception 'دعوت‌نامه منقضی یا نامعتبر است.'; end if;
 update public.pv_channel_invites set use_count=use_count+1 where id=v_invite;
 insert into public.pv_channel_subscribers(channel_id,user_id) values(v_channel,auth.uid()) on conflict do nothing;
 return v_channel;
end; $$;

create or replace function public.pv_channel_toggle_subscription(p_channel_id uuid,p_subscribe boolean)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_visibility text;
begin
 if auth.uid() is null or not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست.'; end if;
 select visibility into v_visibility from public.pv_channels where id=p_channel_id and is_active;
 if not found then raise exception 'کانال در دسترس نیست.'; end if;
 if coalesce(p_subscribe,false) and v_visibility='private'
   and not exists(select 1 from public.pv_channel_subscribers where channel_id=p_channel_id and user_id=auth.uid())
   and not private.pv_channel_can_manage(p_channel_id) then raise exception 'برای عضویت در کانال خصوصی به دعوت‌نامه نیاز داری.'; end if;
 if coalesce(p_subscribe,false) then insert into public.pv_channel_subscribers(channel_id,user_id) values(p_channel_id,auth.uid()) on conflict do nothing;
 else delete from public.pv_channel_subscribers where channel_id=p_channel_id and user_id=auth.uid(); end if;
 return coalesce(p_subscribe,false);
end; $$;

create or replace function public.pv_channel_revoke_invite(p_invite_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 update public.pv_channel_invites i set revoked_at=now()
 where i.id=p_invite_id and private.pv_channel_actor_allowed() and private.pv_channel_can_manage(i.channel_id);
 return found;
end; $$;

create or replace function public.pv_channel_schedule_post(p_channel_id uuid,p_body text,p_publish_at timestamptz)
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_id uuid;
begin
 if not private.pv_channel_actor_allowed() or not private.pv_channel_can_manage(p_channel_id) then raise exception 'دسترسی مدیریت کانال تأیید نشد.'; end if;
 if char_length(btrim(coalesce(p_body,''))) not between 1 and 4000 or p_publish_at<=now() or p_publish_at>now()+interval '90 days' then
  raise exception 'متن یا زمان انتشار معتبر نیست.';
 end if;
 if (select count(*) from public.pv_channel_scheduled_posts where channel_id=p_channel_id and status='scheduled')>=100 then raise exception 'صف انتشار این کانال پر است.'; end if;
 insert into public.pv_channel_scheduled_posts(channel_id,author_id,body,publish_at)
 values(p_channel_id,auth.uid(),btrim(p_body),p_publish_at) returning id into v_id;
 insert into public.pv_channel_audit_log(channel_id,actor_id,action,details)
 values(p_channel_id,auth.uid(),'post_scheduled',jsonb_build_object('scheduled_post_id',v_id,'publish_at',p_publish_at));
 return v_id;
end; $$;

create or replace function public.pv_channel_cancel_scheduled_post(p_scheduled_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_channel uuid;
begin
 select channel_id into v_channel from public.pv_channel_scheduled_posts where id=p_scheduled_id and status='scheduled';
 if not found or not private.pv_channel_actor_allowed() or not private.pv_channel_can_manage(v_channel) then raise exception 'اجازه لغو این انتشار را نداری.'; end if;
 update public.pv_channel_scheduled_posts set status='cancelled',updated_at=now() where id=p_scheduled_id;
 return true;
end; $$;

create or replace function public.pv_channel_publish_due_scheduled(p_batch integer default 20)
returns integer language plpgsql security definer set search_path=''
as $$
declare r record; v_post uuid; v_count integer:=0;
begin
 if auth.role()<>'service_role' then raise exception 'فقط سرویس زمان‌بندی مجاز است.'; end if;
 for r in select s.* from public.pv_channel_scheduled_posts s
   join public.pv_channels c on c.id=s.channel_id and c.is_active
   where s.status='scheduled' and s.publish_at<=now()
   order by s.publish_at,s.id for update of s skip locked
   limit greatest(1,least(coalesce(p_batch,20),100))
 loop
  insert into public.pv_channel_posts(channel_id,author_id,body)
  values(r.channel_id,r.author_id,r.body) returning id into v_post;
  update public.pv_channel_scheduled_posts set status='published',published_post_id=v_post,updated_at=now() where id=r.id;
  insert into public.pv_channel_audit_log(channel_id,actor_id,action,details)
  values(r.channel_id,r.author_id,'scheduled_post_published',jsonb_build_object('scheduled_post_id',r.id,'post_id',v_post));
  v_count:=v_count+1;
 end loop;
 return v_count;
end; $$;

create or replace function public.pv_channel_list_reports(p_channel_id uuid,p_status text default 'open')
returns table(id uuid,post_id uuid,reporter_id uuid,reason text,status text,created_at timestamptz,reviewed_at timestamptz)
language sql stable security definer set search_path=''
as $$
 select r.id,r.post_id,r.reporter_id,r.reason,r.status,r.created_at,r.reviewed_at
 from public.pv_channel_reports r
 where r.channel_id=p_channel_id and private.pv_channel_actor_allowed()
  and private.pv_channel_can_manage(p_channel_id)
  and (coalesce(p_status,'')='' or r.status=p_status)
 order by r.created_at desc limit 100;
$$;

create or replace function public.pv_channel_verify(p_channel_id uuid,p_verified boolean)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 if auth.uid() is null or not private.pv_channel_actor_allowed() or not public.pv_emergency_is_owner_self() then
  raise exception 'تأیید کانال فقط توسط مالک PlayVault انجام می‌شود.';
 end if;
 update public.pv_channels set verified_at=case when p_verified then now() else null end,
  verified_by=case when p_verified then auth.uid() else null end where id=p_channel_id;
 return found;
end; $$;

create table if not exists public.pv_groups (
 id uuid primary key default gen_random_uuid(),
 name text not null check(char_length(btrim(name)) between 2 and 60),
 description text not null default '' check(char_length(description)<=500),
 owner_id uuid not null references auth.users(id) on delete cascade,
 visibility text not null default 'public' check(visibility in ('public','private')),
 avatar_path text,
 cover_path text,
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);
create index if not exists pv_groups_discovery_idx on public.pv_groups(visibility,created_at desc) where is_active;
create index if not exists pv_groups_owner_idx on public.pv_groups(owner_id,created_at desc);

create table if not exists public.pv_group_members (
 group_id uuid not null references public.pv_groups(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null default 'member' check(role in ('owner','admin','member')),
 joined_at timestamptz not null default now(),
 primary key(group_id,user_id)
);
create index if not exists pv_group_members_user_idx on public.pv_group_members(user_id,joined_at desc);

create table if not exists public.pv_group_invites (
 id uuid primary key default gen_random_uuid(),
 group_id uuid not null references public.pv_groups(id) on delete cascade,
 token_hash text not null unique check(token_hash ~ '^[a-f0-9]{64}$'),
 created_by uuid not null references auth.users(id) on delete cascade,
 expires_at timestamptz,
 max_uses integer not null default 50 check(max_uses between 1 and 500),
 use_count integer not null default 0 check(use_count>=0),
 revoked_at timestamptz,
 created_at timestamptz not null default now()
);
create index if not exists pv_group_invites_group_idx on public.pv_group_invites(group_id,created_at desc);

create table if not exists public.pv_group_messages (
 id uuid primary key default gen_random_uuid(),
 group_id uuid not null references public.pv_groups(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(char_length(btrim(body)) between 1 and 4000),
 edited_at timestamptz,
 created_at timestamptz not null default now()
);
create index if not exists pv_group_messages_page_idx on public.pv_group_messages(group_id,created_at desc,id desc);

create table if not exists public.pv_group_audit_log (
 id bigint generated always as identity primary key,
 group_id uuid not null references public.pv_groups(id) on delete cascade,
 actor_id uuid references auth.users(id) on delete set null,
 action text not null,
 details jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create index if not exists pv_group_audit_idx on public.pv_group_audit_log(group_id,created_at desc);

alter table public.pv_groups enable row level security;
alter table public.pv_group_members enable row level security;
alter table public.pv_group_invites enable row level security;
alter table public.pv_group_messages enable row level security;
alter table public.pv_group_audit_log enable row level security;
revoke all on table public.pv_groups,public.pv_group_members,public.pv_group_invites,public.pv_group_messages,public.pv_group_audit_log from public,anon,authenticated;
grant select on table public.pv_groups,public.pv_group_members,public.pv_group_messages to authenticated;

create or replace function private.pv_group_is_member(p_group_id uuid)
returns boolean language sql stable security definer set search_path=''
as $$
 select auth.uid() is not null and private.pv_channel_actor_allowed() and exists(
  select 1 from public.pv_group_members m join public.pv_groups g on g.id=m.group_id
  where m.group_id=p_group_id and m.user_id=auth.uid() and g.is_active
 );
$$;
create or replace function private.pv_group_can_manage(p_group_id uuid)
returns boolean language sql stable security definer set search_path=''
as $$
 select auth.uid() is not null and private.pv_channel_actor_allowed() and exists(
  select 1 from public.pv_group_members m where m.group_id=p_group_id and m.user_id=auth.uid() and m.role in ('owner','admin')
 );
$$;
revoke all on function private.pv_group_is_member(uuid),private.pv_group_can_manage(uuid) from public,anon,authenticated;
grant execute on function private.pv_group_is_member(uuid),private.pv_group_can_manage(uuid) to authenticated;

drop policy if exists pv_groups_read_visible on public.pv_groups;
create policy pv_groups_read_visible on public.pv_groups for select to authenticated
 using(is_active and (visibility='public' or private.pv_group_is_member(id)));
drop policy if exists pv_group_members_read on public.pv_group_members;
create policy pv_group_members_read on public.pv_group_members for select to authenticated
 using(private.pv_group_is_member(group_id) or user_id=auth.uid());
drop policy if exists pv_group_messages_read on public.pv_group_messages;
create policy pv_group_messages_read on public.pv_group_messages for select to authenticated
 using(private.pv_group_is_member(group_id));
drop policy if exists pv_groups_safe_mode on public.pv_groups;
create policy pv_groups_safe_mode on public.pv_groups as restrictive for all to authenticated
 using(private.pv_channel_actor_allowed()) with check(private.pv_channel_actor_allowed());
drop policy if exists pv_group_members_safe_mode on public.pv_group_members;
create policy pv_group_members_safe_mode on public.pv_group_members as restrictive for all to authenticated
 using(private.pv_channel_actor_allowed()) with check(private.pv_channel_actor_allowed());
drop policy if exists pv_group_messages_safe_mode on public.pv_group_messages;
create policy pv_group_messages_safe_mode on public.pv_group_messages as restrictive for all to authenticated
 using(private.pv_channel_actor_allowed()) with check(private.pv_channel_actor_allowed());

create or replace function public.pv_group_create(p_name text,p_description text default '',p_visibility text default 'public')
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_id uuid;
begin
 if auth.uid() is null or not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست.'; end if;
 if char_length(btrim(coalesce(p_name,''))) not between 2 and 60 or char_length(coalesce(p_description,''))>500 or p_visibility not in ('public','private') then raise exception 'اطلاعات گروه معتبر نیست.'; end if;
 if (select count(*) from public.pv_groups where owner_id=auth.uid() and created_at>now()-interval '1 day')>=10 then raise exception 'سقف ساخت گروه روزانه تکمیل شده است.'; end if;
 insert into public.pv_groups(name,description,owner_id,visibility) values(btrim(p_name),btrim(coalesce(p_description,'')),auth.uid(),p_visibility) returning id into v_id;
 insert into public.pv_group_members(group_id,user_id,role) values(v_id,auth.uid(),'owner');
 insert into public.pv_group_audit_log(group_id,actor_id,action) values(v_id,auth.uid(),'group_created');
 return v_id;
end; $$;

create or replace function public.pv_group_discover(p_search text default null,p_after timestamptz default null,p_limit integer default 30)
returns table(id uuid,name text,description text,visibility text,owner_id uuid,member_count bigint,is_member boolean,my_role text,latest_message text,latest_message_at timestamptz)
language sql stable security definer set search_path=''
as $$
 select g.id,g.name,g.description,g.visibility,g.owner_id,
  (select count(*) from public.pv_group_members m where m.group_id=g.id),
  private.pv_group_is_member(g.id),
  (select m.role from public.pv_group_members m where m.group_id=g.id and m.user_id=auth.uid()),
  (select x.body from public.pv_group_messages x where x.group_id=g.id order by x.created_at desc,x.id desc limit 1),
  (select x.created_at from public.pv_group_messages x where x.group_id=g.id order by x.created_at desc,x.id desc limit 1)
 from public.pv_groups g where auth.uid() is not null and private.pv_channel_actor_allowed() and g.is_active
  and (g.visibility='public' or private.pv_group_is_member(g.id))
  and (coalesce(p_search,'')='' or g.name ilike '%'||left(p_search,60)||'%' or g.description ilike '%'||left(p_search,60)||'%')
  and (p_after is null or g.created_at<p_after)
 order by g.created_at desc,g.id desc limit greatest(1,least(coalesce(p_limit,30),50));
$$;

create or replace function public.pv_group_join(p_group_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 if auth.uid() is null or not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست.'; end if;
 if not exists(select 1 from public.pv_groups where id=p_group_id and is_active and visibility='public') then raise exception 'این گروه خصوصی است یا در دسترس نیست.'; end if;
 insert into public.pv_group_members(group_id,user_id) values(p_group_id,auth.uid()) on conflict do nothing;
 return true;
end; $$;

create or replace function public.pv_group_create_invite(p_group_id uuid,p_expires_at timestamptz default null,p_max_uses integer default 50)
returns text language plpgsql security definer set search_path=''
as $$
declare v_token text;
begin
 if not private.pv_group_can_manage(p_group_id) then raise exception 'فقط مدیر گروه می‌تواند دعوت‌نامه بسازد.'; end if;
 if p_max_uses not between 1 and 500 or (p_expires_at is not null and p_expires_at<=now()) then raise exception 'تنظیمات دعوت‌نامه معتبر نیست.'; end if;
 v_token:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
 insert into public.pv_group_invites(group_id,token_hash,created_by,expires_at,max_uses)
 values(p_group_id,encode(extensions.digest(convert_to(v_token,'UTF8'),'sha256'),'hex'),auth.uid(),p_expires_at,p_max_uses);
 return v_token;
end; $$;

create or replace function public.pv_group_join_invite(p_token text)
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_group uuid; v_invite uuid;
begin
 if auth.uid() is null or not private.pv_channel_actor_allowed() or coalesce(length(p_token),0)<>64 or p_token !~ '^[a-f0-9]{64}$' then raise exception 'دعوت‌نامه معتبر نیست.'; end if;
 select i.group_id,i.id into v_group,v_invite from public.pv_group_invites i join public.pv_groups g on g.id=i.group_id
 where i.token_hash=encode(extensions.digest(convert_to(p_token,'UTF8'),'sha256'),'hex')
  and i.revoked_at is null and g.is_active and (i.expires_at is null or i.expires_at>now()) and i.use_count<i.max_uses
 for update of i;
 if not found then raise exception 'دعوت‌نامه منقضی یا نامعتبر است.'; end if;
 update public.pv_group_invites set use_count=use_count+1 where id=v_invite;
 insert into public.pv_group_members(group_id,user_id) values(v_group,auth.uid()) on conflict do nothing;
 return v_group;
end; $$;

create or replace function public.pv_group_send_message(p_group_id uuid,p_body text)
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_id uuid; v_body text:=btrim(coalesce(p_body,''));
begin
 if not private.pv_group_is_member(p_group_id) then raise exception 'ابتدا عضو گروه شو.'; end if;
 if char_length(v_body) not between 1 and 4000 then raise exception 'پیام باید ۱ تا ۴۰۰۰ نویسه باشد.'; end if;
 if (select count(*) from public.pv_group_messages where user_id=auth.uid() and created_at>now()-interval '1 minute')>=20 then raise exception 'برای جلوگیری از هرزنامه کمی بعد دوباره تلاش کن.'; end if;
 insert into public.pv_group_messages(group_id,user_id,body) values(p_group_id,auth.uid(),v_body) returning id into v_id;
 return v_id;
end; $$;

create or replace function public.pv_group_messages_page(p_group_id uuid,p_before timestamptz default null,p_before_id uuid default null,p_limit integer default 40)
returns table(id uuid,user_id uuid,body text,created_at timestamptz,edited_at timestamptz)
language sql stable security definer set search_path=''
as $$
 select m.id,m.user_id,m.body,m.created_at,m.edited_at from public.pv_group_messages m
 where m.group_id=p_group_id and private.pv_group_is_member(p_group_id)
  and (p_before is null or (m.created_at,m.id)<(p_before,p_before_id))
 order by m.created_at desc,m.id desc limit greatest(1,least(coalesce(p_limit,40),100));
$$;

create or replace function public.pv_group_set_member_role(p_group_id uuid,p_user_id uuid,p_role text)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_owner uuid;
begin
 select owner_id into v_owner from public.pv_groups where id=p_group_id and is_active;
 if not found or auth.uid()<>v_owner or not private.pv_channel_actor_allowed() then raise exception 'فقط مالک گروه می‌تواند مدیر تعیین کند.'; end if;
 if p_user_id=v_owner or p_role not in ('admin','member') or not exists(select 1 from public.pv_group_members where group_id=p_group_id and user_id=p_user_id) then raise exception 'عضو یا نقش معتبر نیست.'; end if;
 update public.pv_group_members set role=p_role where group_id=p_group_id and user_id=p_user_id;
 insert into public.pv_group_audit_log(group_id,actor_id,action,details) values(p_group_id,auth.uid(),'member_role_changed',jsonb_build_object('target_user',p_user_id,'role',p_role));
 return true;
end; $$;

create or replace function public.pv_group_leave(p_group_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 if not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست.'; end if;
 if exists(select 1 from public.pv_group_members where group_id=p_group_id and user_id=auth.uid() and role='owner') then raise exception 'مالک باید ابتدا مالک جدید تعیین کند یا گروه را ببندد.'; end if;
 delete from public.pv_group_members where group_id=p_group_id and user_id=auth.uid();
 return found;
end; $$;

create or replace function public.pv_group_delete_message(p_message_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_group uuid; v_author uuid;
begin
 select group_id,user_id into v_group,v_author from public.pv_group_messages where id=p_message_id;
 if not found or (v_author<>auth.uid() and not private.pv_group_can_manage(v_group)) then raise exception 'اجازه حذف این پیام را نداری.'; end if;
 delete from public.pv_group_messages where id=p_message_id;
 insert into public.pv_group_audit_log(group_id,actor_id,action,details) values(v_group,auth.uid(),'message_deleted',jsonb_build_object('message_id',p_message_id));
 return true;
end; $$;

-- Quarantine channel uploads until the existing ClamAV worker marks them clean.
alter table private.pv_storage_scan_queue drop constraint if exists pv_storage_scan_queue_bucket_id_check;
alter table private.pv_storage_scan_queue add constraint pv_storage_scan_queue_bucket_id_check
 check(bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments','pv-view-once','pv-stories','pv-channel-media'));

create or replace function private.pv_enqueue_storage_scan()
returns trigger language plpgsql security definer set search_path=pg_catalog,private
as $$
begin
 if new.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments','pv-view-once','pv-stories','pv-channel-media') then
  insert into private.pv_storage_scan_queue(storage_object_id,bucket_id,object_name,status,sha256,scanner,scan_detail,attempts,scanned_at,updated_at)
  values(new.id,new.bucket_id,new.name,'pending',null,null,null,0,null,now())
  on conflict(bucket_id,object_name) do update set storage_object_id=excluded.storage_object_id,status='pending',
   sha256=null,scanner=null,scan_detail=null,attempts=0,scanned_at=null,updated_at=now();
 end if;
 return new;
end; $$;

drop trigger if exists pv_storage_scan_queue_after_insert on storage.objects;
create trigger pv_storage_scan_queue_after_insert after insert or update of bucket_id,name on storage.objects
 for each row when(new.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments','pv-view-once','pv-stories','pv-channel-media'))
 execute function private.pv_enqueue_storage_scan();

create or replace function public.pv_storage_scan_list_pending()
returns table(id uuid,bucket_id text,object_name text,attempts integer)
language sql stable security definer set search_path=pg_catalog,private
as $$
 select q.id,q.bucket_id,q.object_name,q.attempts from private.pv_storage_scan_queue q
 where q.status in ('pending','error') and q.attempts<5
  and q.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments','pv-view-once','pv-stories','pv-channel-media')
 order by q.created_at asc limit 50;
$$;

create or replace function public.pv_storage_scan_record_result(p_id uuid,p_status text,p_sha256 text,p_detail text,p_attempts integer)
returns jsonb language plpgsql security definer set search_path=pg_catalog,private
as $$
declare v_row private.pv_storage_scan_queue%rowtype;
begin
 if p_status not in ('clean','quarantined','error') or p_attempts not between 1 and 5
  or (p_status<>'error' and coalesce(p_sha256,'') !~ '^[a-f0-9]{64}$') or length(coalesce(p_detail,''))>500 then
  raise exception 'invalid_scan_result';
 end if;
 update private.pv_storage_scan_queue q set status=p_status,sha256=nullif(p_sha256,''),
  scanner='ClamAV',scan_detail=nullif(p_detail,''),attempts=p_attempts,scanned_at=now(),updated_at=now()
 where q.id=p_id and q.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments','pv-view-once','pv-stories','pv-channel-media') returning q.* into v_row;
 if not found then return null; end if;
 return jsonb_build_object('id',v_row.id,'bucket_id',v_row.bucket_id,'object_name',v_row.object_name,'status',v_row.status,'scanned_at',v_row.scanned_at);
end; $$;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('pv-channel-media','pv-channel-media',false,50000000,
 array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','application/pdf','text/plain','application/zip'])
on conflict(id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists pv_channel_media_upload_own on storage.objects;
create policy pv_channel_media_upload_own on storage.objects for insert to authenticated
 with check(bucket_id='pv-channel-media'
  and (storage.foldername(name))[2]=(select auth.uid())::text
  and private.pv_channel_actor_allowed()
  and (exists(select 1 from public.pv_channels c where c.id::text=(storage.foldername(name))[1] and private.pv_channel_can_manage(c.id))
   or exists(select 1 from public.pv_groups g where g.id::text=(storage.foldername(name))[1] and private.pv_group_is_member(g.id))));
drop policy if exists pv_channel_media_read_clean on storage.objects;
create policy pv_channel_media_read_clean on storage.objects for select to authenticated
 using(bucket_id='pv-channel-media'
  and private.pv_storage_object_is_clean(bucket_id,name)
  and exists(select 1 from public.pv_channels c where c.id::text=(storage.foldername(name))[1] and private.pv_channel_can_read(c.id)));
drop policy if exists pv_channel_media_update_own on storage.objects;
create policy pv_channel_media_update_own on storage.objects for update to authenticated
 using(bucket_id='pv-channel-media' and (storage.foldername(name))[2]=(select auth.uid())::text and private.pv_channel_actor_allowed())
 with check(bucket_id='pv-channel-media' and (storage.foldername(name))[2]=(select auth.uid())::text and private.pv_channel_actor_allowed());

create policy pv_channel_media_insert_meta on public.pv_channel_media for insert to authenticated
 with check(uploaded_by=auth.uid() and private.pv_channel_actor_allowed() and private.pv_channel_can_manage(channel_id)
  and object_path like channel_id::text||'/'||auth.uid()::text||'/%');
create policy pv_channel_media_safe_mode on public.pv_channel_media as restrictive for all to authenticated
 using(private.pv_channel_actor_allowed()) with check(private.pv_channel_actor_allowed());


create table if not exists public.pv_group_media (
 id uuid primary key default gen_random_uuid(),
 group_id uuid not null references public.pv_groups(id) on delete cascade,
 message_id uuid not null references public.pv_group_messages(id) on delete cascade,
 uploaded_by uuid not null references auth.users(id) on delete cascade,
 bucket_id text not null default 'pv-channel-media' check(bucket_id='pv-channel-media'),
 object_path text not null unique,
 mime_type text not null check(mime_type in ('image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','application/pdf','text/plain','application/zip')),
 byte_size bigint not null check(byte_size between 1 and 50000000),
 created_at timestamptz not null default now()
);
create index if not exists pv_group_media_message_idx on public.pv_group_media(message_id,created_at);
alter table public.pv_group_media enable row level security;
revoke all on table public.pv_group_media from public,anon,authenticated;
grant select,insert on table public.pv_group_media to authenticated;
create policy pv_group_media_read on public.pv_group_media for select to authenticated using(private.pv_group_is_member(group_id));
create policy pv_group_media_insert on public.pv_group_media for insert to authenticated
 with check(uploaded_by=auth.uid() and private.pv_group_is_member(group_id)
  and object_path like group_id::text||'/'||auth.uid()::text||'/%');
create policy pv_group_media_safe_mode on public.pv_group_media as restrictive for all to authenticated
 using(private.pv_channel_actor_allowed()) with check(private.pv_channel_actor_allowed());

drop policy if exists pv_group_media_upload_own on storage.objects;
create policy pv_group_media_upload_own on storage.objects for insert to authenticated
 with check(bucket_id='pv-channel-media'
  and (storage.foldername(name))[2]=(select auth.uid())::text
  and private.pv_channel_actor_allowed()
  and exists(select 1 from public.pv_groups g where g.id::text=(storage.foldername(name))[1] and private.pv_group_is_member(g.id)));
drop policy if exists pv_group_media_read_clean on storage.objects;
create policy pv_group_media_read_clean on storage.objects for select to authenticated
 using(bucket_id='pv-channel-media'
  and private.pv_storage_object_is_clean(bucket_id,name)
  and exists(select 1 from public.pv_groups g where g.id::text=(storage.foldername(name))[1] and private.pv_group_is_member(g.id)));

revoke all on function public.pv_channel_discover(text,text,timestamptz,uuid,integer),
 public.pv_channel_update_profile(uuid,text,text,text,text),public.pv_channel_create_invite(uuid,timestamptz,integer),
 public.pv_channel_join_invite(text),public.pv_channel_revoke_invite(uuid),public.pv_channel_schedule_post(uuid,text,timestamptz),
 public.pv_channel_cancel_scheduled_post(uuid),public.pv_channel_publish_due_scheduled(integer),public.pv_channel_list_reports(uuid,text),
 public.pv_channel_verify(uuid,boolean),public.pv_group_create(text,text,text),public.pv_group_discover(text,timestamptz,integer),
 public.pv_group_join(uuid),public.pv_group_create_invite(uuid,timestamptz,integer),public.pv_group_join_invite(text),
 public.pv_group_send_message(uuid,text),public.pv_group_messages_page(uuid,timestamptz,uuid,integer),public.pv_group_set_member_role(uuid,uuid,text),
 public.pv_group_leave(uuid),public.pv_group_delete_message(uuid) from public,anon;
grant execute on function public.pv_channel_discover(text,text,timestamptz,uuid,integer),
 public.pv_channel_update_profile(uuid,text,text,text,text),public.pv_channel_create_invite(uuid,timestamptz,integer),
 public.pv_channel_join_invite(text),public.pv_channel_revoke_invite(uuid),public.pv_channel_schedule_post(uuid,text,timestamptz),
 public.pv_channel_cancel_scheduled_post(uuid),public.pv_channel_list_reports(uuid,text),public.pv_channel_verify(uuid,boolean),
 public.pv_group_create(text,text,text),public.pv_group_discover(text,timestamptz,integer),public.pv_group_join(uuid),
 public.pv_group_create_invite(uuid,timestamptz,integer),public.pv_group_join_invite(text),public.pv_group_send_message(uuid,text),
 public.pv_group_messages_page(uuid,timestamptz,uuid,integer),public.pv_group_set_member_role(uuid,uuid,text),
 public.pv_group_leave(uuid),public.pv_group_delete_message(uuid) to authenticated;
revoke all on function public.pv_channel_publish_due_scheduled(integer) from public,anon,authenticated;
grant execute on function public.pv_channel_publish_due_scheduled(integer) to service_role;
revoke all on function public.pv_storage_scan_list_pending(),public.pv_storage_scan_record_result(uuid,text,text,text,integer) from public,anon,authenticated;
grant execute on function public.pv_storage_scan_list_pending(),public.pv_storage_scan_record_result(uuid,text,text,text,integer) to service_role;

notify pgrst,'reload schema';

-- Explicit execute grants: no anonymous invocation of security-definer routines.
revoke execute on function public.pv_channel_discover(text,text,timestamptz,uuid,integer),
 public.pv_channel_list(text),public.pv_channel_update_profile(uuid,text,text,text,text),
 public.pv_channel_create_invite(uuid,timestamptz,integer),public.pv_channel_join_invite(text),
 public.pv_channel_toggle_subscription(uuid,boolean),public.pv_channel_revoke_invite(uuid),
 public.pv_channel_schedule_post(uuid,text,timestamptz),public.pv_channel_cancel_scheduled_post(uuid),
 public.pv_channel_list_reports(uuid,text),public.pv_channel_verify(uuid,boolean),
 public.pv_group_create(text,text,text),public.pv_group_discover(text,timestamptz,integer),
 public.pv_group_join(uuid),public.pv_group_create_invite(uuid,timestamptz,integer),
 public.pv_group_join_invite(text),public.pv_group_send_message(uuid,text),
 public.pv_group_messages_page(uuid,timestamptz,uuid,integer),public.pv_group_set_member_role(uuid,uuid,text),
 public.pv_group_leave(uuid),public.pv_group_delete_message(uuid)
 from public,anon,authenticated;

grant execute on function public.pv_channel_discover(text,text,timestamptz,uuid,integer),
 public.pv_channel_list(text),public.pv_channel_update_profile(uuid,text,text,text,text),
 public.pv_channel_create_invite(uuid,timestamptz,integer),public.pv_channel_join_invite(text),
 public.pv_channel_toggle_subscription(uuid,boolean),public.pv_channel_revoke_invite(uuid),
 public.pv_channel_schedule_post(uuid,text,timestamptz),public.pv_channel_cancel_scheduled_post(uuid),
 public.pv_channel_list_reports(uuid,text),public.pv_channel_verify(uuid,boolean),
 public.pv_group_create(text,text,text),public.pv_group_discover(text,timestamptz,integer),
 public.pv_group_join(uuid),public.pv_group_create_invite(uuid,timestamptz,integer),
 public.pv_group_join_invite(text),public.pv_group_send_message(uuid,text),
 public.pv_group_messages_page(uuid,timestamptz,uuid,integer),public.pv_group_set_member_role(uuid,uuid,text),
 public.pv_group_leave(uuid),public.pv_group_delete_message(uuid) to authenticated;

-- Per-function ACL declarations for migration scanners and explicit least privilege.
revoke execute on function public.pv_channel_discover(text,text,timestamptz,uuid,integer) from public,anon,authenticated;
grant execute on function public.pv_channel_discover(text,text,timestamptz,uuid,integer) to authenticated;
revoke execute on function public.pv_channel_list(text) from public,anon,authenticated;
grant execute on function public.pv_channel_list(text) to authenticated;
revoke execute on function public.pv_channel_update_profile(uuid,text,text,text,text) from public,anon,authenticated;
grant execute on function public.pv_channel_update_profile(uuid,text,text,text,text) to authenticated;
revoke execute on function public.pv_channel_create_invite(uuid,timestamptz,integer) from public,anon,authenticated;
grant execute on function public.pv_channel_create_invite(uuid,timestamptz,integer) to authenticated;
revoke execute on function public.pv_channel_join_invite(text) from public,anon,authenticated;
grant execute on function public.pv_channel_join_invite(text) to authenticated;
revoke execute on function public.pv_channel_toggle_subscription(uuid,boolean) from public,anon,authenticated;
grant execute on function public.pv_channel_toggle_subscription(uuid,boolean) to authenticated;
revoke execute on function public.pv_channel_revoke_invite(uuid) from public,anon,authenticated;
grant execute on function public.pv_channel_revoke_invite(uuid) to authenticated;
revoke execute on function public.pv_channel_schedule_post(uuid,text,timestamptz) from public,anon,authenticated;
grant execute on function public.pv_channel_schedule_post(uuid,text,timestamptz) to authenticated;
revoke execute on function public.pv_channel_cancel_scheduled_post(uuid) from public,anon,authenticated;
grant execute on function public.pv_channel_cancel_scheduled_post(uuid) to authenticated;
revoke execute on function public.pv_channel_list_reports(uuid,text) from public,anon,authenticated;
grant execute on function public.pv_channel_list_reports(uuid,text) to authenticated;
revoke execute on function public.pv_channel_verify(uuid,boolean) from public,anon,authenticated;
grant execute on function public.pv_channel_verify(uuid,boolean) to authenticated;
revoke execute on function public.pv_group_create(text,text,text) from public,anon,authenticated;
grant execute on function public.pv_group_create(text,text,text) to authenticated;
revoke execute on function public.pv_group_discover(text,timestamptz,integer) from public,anon,authenticated;
grant execute on function public.pv_group_discover(text,timestamptz,integer) to authenticated;
revoke execute on function public.pv_group_join(uuid) from public,anon,authenticated;
grant execute on function public.pv_group_join(uuid) to authenticated;
revoke execute on function public.pv_group_create_invite(uuid,timestamptz,integer) from public,anon,authenticated;
grant execute on function public.pv_group_create_invite(uuid,timestamptz,integer) to authenticated;
revoke execute on function public.pv_group_join_invite(text) from public,anon,authenticated;
grant execute on function public.pv_group_join_invite(text) to authenticated;
revoke execute on function public.pv_group_send_message(uuid,text) from public,anon,authenticated;
grant execute on function public.pv_group_send_message(uuid,text) to authenticated;
revoke execute on function public.pv_group_messages_page(uuid,timestamptz,uuid,integer) from public,anon,authenticated;
grant execute on function public.pv_group_messages_page(uuid,timestamptz,uuid,integer) to authenticated;
revoke execute on function public.pv_group_set_member_role(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.pv_group_set_member_role(uuid,uuid,text) to authenticated;
revoke execute on function public.pv_group_leave(uuid) from public,anon,authenticated;
grant execute on function public.pv_group_leave(uuid) to authenticated;
revoke execute on function public.pv_group_delete_message(uuid) from public,anon,authenticated;
grant execute on function public.pv_group_delete_message(uuid) to authenticated;

create or replace function public.pv_channel_posts_page(p_channel_id uuid,p_before timestamptz default null,p_before_id uuid default null,p_limit integer default 30)
returns table(id uuid,author_id uuid,body text,created_at timestamptz)
language sql stable security definer set search_path=''
as $$
 select p.id,p.author_id,p.body,p.created_at
 from public.pv_channel_posts p
 where p.channel_id=p_channel_id and private.pv_channel_can_read(p_channel_id)
  and (p_before is null or (p.created_at,p.id)<(p_before,p_before_id))
 order by p.created_at desc,p.id desc
 limit greatest(1,least(coalesce(p_limit,30),50));
$$;
revoke execute on function public.pv_channel_posts_page(uuid,timestamptz,uuid,integer) from public,anon,authenticated;
grant execute on function public.pv_channel_posts_page(uuid,timestamptz,uuid,integer) to authenticated;
