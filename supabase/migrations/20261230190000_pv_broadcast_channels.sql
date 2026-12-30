-- Secure public broadcast channels for PlayVault Player Community.
create table if not exists public.pv_channels (
 id uuid primary key default gen_random_uuid(),
 title text not null check(char_length(btrim(title)) between 2 and 60),
 description text not null default '' check(char_length(description)<=400),
 owner_id uuid not null references auth.users(id) on delete cascade,
 comments_enabled boolean not null default true,
 reactions_enabled boolean not null default true,
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);
create index if not exists pv_channels_active_created_idx on public.pv_channels(is_active,created_at desc);
create index if not exists pv_channels_owner_idx on public.pv_channels(owner_id,created_at desc);

create table if not exists public.pv_channel_admins (
 channel_id uuid not null references public.pv_channels(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 granted_by uuid not null references auth.users(id),
 created_at timestamptz not null default now(),
 primary key(channel_id,user_id)
);
create index if not exists pv_channel_admins_user_idx on public.pv_channel_admins(user_id,channel_id);

create table if not exists public.pv_channel_subscribers (
 channel_id uuid not null references public.pv_channels(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(channel_id,user_id)
);
create index if not exists pv_channel_subscribers_user_idx on public.pv_channel_subscribers(user_id,created_at desc);

create table if not exists public.pv_channel_posts (
 id uuid primary key default gen_random_uuid(),
 channel_id uuid not null references public.pv_channels(id) on delete cascade,
 author_id uuid not null references auth.users(id) on delete restrict,
 body text not null check(char_length(btrim(body)) between 1 and 4000),
 created_at timestamptz not null default now()
);
create index if not exists pv_channel_posts_channel_created_idx on public.pv_channel_posts(channel_id,created_at desc);

create table if not exists public.pv_channel_comments (
 id uuid primary key default gen_random_uuid(),
 post_id uuid not null references public.pv_channel_posts(id) on delete cascade,
 author_id uuid not null references auth.users(id) on delete cascade,
 body text not null check(char_length(btrim(body)) between 1 and 1000),
 created_at timestamptz not null default now()
);
create index if not exists pv_channel_comments_post_created_idx on public.pv_channel_comments(post_id,created_at);

create table if not exists public.pv_channel_reactions (
 post_id uuid not null references public.pv_channel_posts(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 emoji text not null check(emoji in ('👍','❤️','😂','🔥','🎮','👏')),
 created_at timestamptz not null default now(),
 primary key(post_id,user_id,emoji)
);
create index if not exists pv_channel_reactions_post_idx on public.pv_channel_reactions(post_id,emoji);

alter table public.pv_channels enable row level security;
alter table public.pv_channel_admins enable row level security;
alter table public.pv_channel_subscribers enable row level security;
alter table public.pv_channel_posts enable row level security;
alter table public.pv_channel_comments enable row level security;
alter table public.pv_channel_reactions enable row level security;

create or replace function private.pv_channel_actor_allowed()
returns boolean language plpgsql stable security definer set search_path=''
as $
declare v_uid uuid:=auth.uid(); v_status text; v_action text; v_expires timestamptz;
begin
 if v_uid is null or not private.pv_emergency_access_allowed() then return false; end if;
 select c.status into v_status from public.pv22_account_controls c where c.user_id=v_uid;
 if coalesce(v_status,'active')<>'active' then return false; end if;
 select s.action,s.expires_at into v_action,v_expires
 from public.pv22_user_sanctions s
 where s.user_id=v_uid and s.action in ('ban','unban','deactivate','reactivate')
 order by s.created_at desc,s.id desc limit 1;
 if found and v_action in ('ban','deactivate') and (v_expires is null or v_expires>now()) then return false; end if;
 return true;
end;$;

create or replace function private.pv_channel_can_manage(p_channel_id uuid)
returns boolean language sql stable security definer set search_path=''
as $$
 select private.pv_channel_actor_allowed() and exists(select 1 from public.pv_channels c where c.id=p_channel_id and
  (c.owner_id=auth.uid()
   or exists(select 1 from public.pv_channel_admins a where a.channel_id=c.id and a.user_id=auth.uid())
));
$$;
create or replace function private.pv_channel_can_read(p_channel_id uuid)
returns boolean language sql stable security definer set search_path=''
as $$
 select private.pv_emergency_access_allowed() and exists(select 1 from public.pv_channels c where c.id=p_channel_id and c.is_active);
$$;
revoke all on function private.pv_channel_actor_allowed(),private.pv_channel_can_manage(uuid),private.pv_channel_can_read(uuid) from public,anon,authenticated;
grant execute on function private.pv_channel_actor_allowed(),private.pv_channel_can_manage(uuid),private.pv_channel_can_read(uuid) to authenticated;
grant usage on schema private to authenticated;

drop policy if exists pv_channels_read_active on public.pv_channels;
create policy pv_channels_read_active on public.pv_channels for select to authenticated
 using(is_active or owner_id=(select auth.uid()) or private.pv_channel_can_manage(id));
drop policy if exists pv_channel_admins_read_scoped on public.pv_channel_admins;
create policy pv_channel_admins_read_scoped on public.pv_channel_admins for select to authenticated
 using(user_id=(select auth.uid()) or private.pv_channel_can_manage(channel_id));
drop policy if exists pv_channel_subscribers_read_scoped on public.pv_channel_subscribers;
create policy pv_channel_subscribers_read_scoped on public.pv_channel_subscribers for select to authenticated
 using(user_id=(select auth.uid()) or private.pv_channel_can_manage(channel_id));
drop policy if exists pv_channel_posts_read_active on public.pv_channel_posts;
create policy pv_channel_posts_read_active on public.pv_channel_posts for select to authenticated
 using(private.pv_channel_can_read(channel_id));
drop policy if exists pv_channel_comments_read_active on public.pv_channel_comments;
create policy pv_channel_comments_read_active on public.pv_channel_comments for select to authenticated
 using(exists(select 1 from public.pv_channel_posts p join public.pv_channels c on c.id=p.channel_id where p.id=post_id and c.comments_enabled and private.pv_channel_can_read(c.id)));
drop policy if exists pv_channel_reactions_read_active on public.pv_channel_reactions;
create policy pv_channel_reactions_read_active on public.pv_channel_reactions for select to authenticated
 using(exists(select 1 from public.pv_channel_posts p join public.pv_channels c on c.id=p.channel_id where p.id=post_id and c.reactions_enabled and private.pv_channel_can_read(c.id)));

drop policy if exists pv_channel_safe_mode_lock on public.pv_channels;
create policy pv_channel_safe_mode_lock on public.pv_channels as restrictive for all to authenticated
 using(private.pv_emergency_access_allowed()) with check(private.pv_emergency_access_allowed());
drop policy if exists pv_channel_admins_safe_mode_lock on public.pv_channel_admins;
create policy pv_channel_admins_safe_mode_lock on public.pv_channel_admins as restrictive for all to authenticated
 using(private.pv_emergency_access_allowed()) with check(private.pv_emergency_access_allowed());
drop policy if exists pv_channel_subscribers_safe_mode_lock on public.pv_channel_subscribers;
create policy pv_channel_subscribers_safe_mode_lock on public.pv_channel_subscribers as restrictive for all to authenticated
 using(private.pv_emergency_access_allowed()) with check(private.pv_emergency_access_allowed());
drop policy if exists pv_channel_posts_safe_mode_lock on public.pv_channel_posts;
create policy pv_channel_posts_safe_mode_lock on public.pv_channel_posts as restrictive for all to authenticated
 using(private.pv_emergency_access_allowed()) with check(private.pv_emergency_access_allowed());
drop policy if exists pv_channel_comments_safe_mode_lock on public.pv_channel_comments;
create policy pv_channel_comments_safe_mode_lock on public.pv_channel_comments as restrictive for all to authenticated
 using(private.pv_emergency_access_allowed()) with check(private.pv_emergency_access_allowed());
drop policy if exists pv_channel_reactions_safe_mode_lock on public.pv_channel_reactions;
create policy pv_channel_reactions_safe_mode_lock on public.pv_channel_reactions as restrictive for all to authenticated
 using(private.pv_emergency_access_allowed()) with check(private.pv_emergency_access_allowed());

revoke all on table public.pv_channels,public.pv_channel_admins,public.pv_channel_subscribers,public.pv_channel_posts,public.pv_channel_comments,public.pv_channel_reactions from public,anon,authenticated;
grant select on table public.pv_channels,public.pv_channel_admins,public.pv_channel_subscribers,public.pv_channel_posts,public.pv_channel_comments,public.pv_channel_reactions to authenticated;

create or replace function public.pv_channel_list(p_search text default null)
returns table(id uuid,title text,description text,owner_id uuid,comments_enabled boolean,reactions_enabled boolean,subscriber_count bigint,is_subscribed boolean,is_owner boolean,can_manage boolean,latest_post_body text,latest_post_at timestamptz)
language sql stable security definer set search_path=''
as $$
 select c.id,c.title,c.description,c.owner_id,c.comments_enabled,c.reactions_enabled,
  (select count(*) from public.pv_channel_subscribers s where s.channel_id=c.id),
  (c.owner_id=auth.uid() or exists(select 1 from public.pv_channel_subscribers s where s.channel_id=c.id and s.user_id=auth.uid())
   or exists(select 1 from public.pv_channel_admins a where a.channel_id=c.id and a.user_id=auth.uid())),
  c.owner_id=auth.uid(),private.pv_channel_can_manage(c.id),
  (select p.body from public.pv_channel_posts p where p.channel_id=c.id order by p.created_at desc limit 1),
  (select p.created_at from public.pv_channel_posts p where p.channel_id=c.id order by p.created_at desc limit 1)
 from public.pv_channels c
 where auth.uid() is not null and private.pv_emergency_access_allowed() and c.is_active and (coalesce(p_search,'')='' or c.title ilike '%'||left(p_search,60)||'%' or c.description ilike '%'||left(p_search,60)||'%')
 order by c.created_at desc limit 100;
$$;

create or replace function public.pv_channel_create(p_title text,p_description text default '',p_comments_enabled boolean default true,p_reactions_enabled boolean default true)
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_uid uuid:=auth.uid(); v_id uuid;
begin
 if v_uid is null then raise exception 'برای ساخت کانال وارد حساب شو.'; end if;
 if not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 if char_length(btrim(coalesce(p_title,''))) not between 2 and 60 or char_length(coalesce(p_description,''))>400 then raise exception 'نام یا توضیحات کانال معتبر نیست.'; end if;
 if (select count(*) from public.pv_channels c where c.owner_id=v_uid and c.created_at>now()-interval '1 day')>=5 then raise exception 'سقف ساخت کانال روزانه تکمیل شده است.'; end if;
 insert into public.pv_channels(title,description,owner_id,comments_enabled,reactions_enabled)
 values(btrim(p_title),btrim(coalesce(p_description,'')),v_uid,coalesce(p_comments_enabled,true),coalesce(p_reactions_enabled,true)) returning id into v_id;
 insert into public.pv_channel_subscribers(channel_id,user_id) values(v_id,v_uid);
 return v_id;
end;$$;

create or replace function public.pv_channel_set_admin(p_channel_id uuid,p_user_id uuid,p_enabled boolean)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_owner uuid;
begin
 select owner_id into v_owner from public.pv_channels where id=p_channel_id and is_active;
 if not found then raise exception 'کانال پیدا نشد.'; end if;
 if not private.pv_channel_actor_allowed() or auth.uid()<>v_owner then raise exception 'فقط مالک کانال یا مالک PlayVault می‌تواند مدیر تعیین کند.'; end if;
 if p_user_id is null or p_user_id=v_owner or not exists(select 1 from auth.users where id=p_user_id) then raise exception 'شناسه حساب مدیر معتبر نیست.'; end if;
 if p_enabled then
  insert into public.pv_channel_admins(channel_id,user_id,granted_by) values(p_channel_id,p_user_id,auth.uid()) on conflict do nothing;
  insert into public.pv_channel_subscribers(channel_id,user_id) values(p_channel_id,p_user_id) on conflict do nothing;
 else
  delete from public.pv_channel_admins where channel_id=p_channel_id and user_id=p_user_id;
 end if;
 return true;
end;$$;

create or replace function public.pv_channel_update_settings(p_channel_id uuid,p_comments_enabled boolean,p_reactions_enabled boolean)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 if not private.pv_channel_actor_allowed() or not private.pv_channel_can_manage(p_channel_id) then raise exception 'دسترسی مدیریت کانال تأیید نشد.'; end if;
 update public.pv_channels set comments_enabled=coalesce(p_comments_enabled,false),reactions_enabled=coalesce(p_reactions_enabled,false) where id=p_channel_id and is_active;
 if not found then raise exception 'کانال پیدا نشد.'; end if; return true;
end;$$;

create or replace function public.pv_channel_toggle_subscription(p_channel_id uuid,p_subscribe boolean)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 if not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 if not exists(select 1 from public.pv_channels where id=p_channel_id and is_active) then raise exception 'کانال در دسترس نیست.'; end if;
 if coalesce(p_subscribe,false) then insert into public.pv_channel_subscribers(channel_id,user_id) values(p_channel_id,auth.uid()) on conflict do nothing;
 else delete from public.pv_channel_subscribers where channel_id=p_channel_id and user_id=auth.uid(); end if;
 return coalesce(p_subscribe,false);
end;$$;

create or replace function public.pv_channel_publish(p_channel_id uuid,p_body text)
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_id uuid; v_body text:=btrim(coalesce(p_body,''));
begin
 if auth.uid() is null or not private.pv_channel_can_manage(p_channel_id) then raise exception 'فقط مالک یا مدیر کانال اجازه انتشار پست دارد.'; end if;
 if not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 if char_length(v_body) not between 1 and 4000 then raise exception 'متن پست باید ۱ تا ۴۰۰۰ نویسه باشد.'; end if;
 if (select count(*) from public.pv_channel_posts where author_id=auth.uid() and created_at>now()-interval '1 minute')>=10 then raise exception 'برای جلوگیری از هرزنامه، کمی بعد دوباره تلاش کن.'; end if;
 insert into public.pv_channel_posts(channel_id,author_id,body) values(p_channel_id,auth.uid(),v_body) returning id into v_id; return v_id;
end;$$;

create or replace function public.pv_channel_delete_post(p_post_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_channel uuid;
begin
 if not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 select channel_id into v_channel from public.pv_channel_posts where id=p_post_id;
 if not found or not private.pv_channel_can_manage(v_channel) then raise exception 'فقط مدیر کانال می‌تواند پست را حذف کند.'; end if;
 delete from public.pv_channel_posts where id=p_post_id; return true;
end;$$;

create or replace function public.pv_channel_toggle_reaction(p_post_id uuid,p_emoji text)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_channel uuid; v_enabled boolean; v_exists boolean;
begin
 if not private.pv_channel_actor_allowed() or p_emoji not in ('👍','❤️','😂','🔥','🎮','👏') then raise exception 'واکنش نامعتبر است.'; end if;
 select p.channel_id,c.reactions_enabled into v_channel,v_enabled from public.pv_channel_posts p join public.pv_channels c on c.id=p.channel_id where p.id=p_post_id and c.is_active;
 if not found or not v_enabled then raise exception 'واکنش برای این پست فعال نیست.'; end if;
 if not exists(select 1 from public.pv_channel_subscribers where channel_id=v_channel and user_id=auth.uid()) and not private.pv_channel_can_manage(v_channel) then raise exception 'برای واکنش ابتدا کانال را دنبال کن.'; end if;
 select exists(select 1 from public.pv_channel_reactions where post_id=p_post_id and user_id=auth.uid() and emoji=p_emoji) into v_exists;
 if v_exists then delete from public.pv_channel_reactions where post_id=p_post_id and user_id=auth.uid() and emoji=p_emoji; return false; end if;
 insert into public.pv_channel_reactions(post_id,user_id,emoji) values(p_post_id,auth.uid(),p_emoji) on conflict do nothing; return true;
end;$$;

create or replace function public.pv_channel_add_comment(p_post_id uuid,p_body text)
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_channel uuid; v_enabled boolean; v_id uuid; v_body text:=btrim(coalesce(p_body,''));
begin
 if not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 if char_length(v_body) not between 1 and 1000 then raise exception 'نظر باید ۱ تا ۱۰۰۰ نویسه باشد.'; end if;
 select p.channel_id,c.comments_enabled into v_channel,v_enabled from public.pv_channel_posts p join public.pv_channels c on c.id=p.channel_id where p.id=p_post_id and c.is_active;
 if not found or not v_enabled then raise exception 'نظر دادن برای این کانال فعال نیست.'; end if;
 if not exists(select 1 from public.pv_channel_subscribers where channel_id=v_channel and user_id=auth.uid()) and not private.pv_channel_can_manage(v_channel) then raise exception 'برای نظر دادن ابتدا کانال را دنبال کن.'; end if;
 if (select count(*) from public.pv_channel_comments where author_id=auth.uid() and created_at>now()-interval '1 minute')>=10 then raise exception 'برای جلوگیری از هرزنامه، کمی بعد دوباره تلاش کن.'; end if;
 insert into public.pv_channel_comments(post_id,author_id,body) values(p_post_id,auth.uid(),v_body) returning id into v_id; return v_id;
end;$$;

create or replace function public.pv_channel_delete_comment(p_comment_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_author uuid; v_channel uuid;
begin
 if not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 select c.author_id,p.channel_id into v_author,v_channel from public.pv_channel_comments c join public.pv_channel_posts p on p.id=c.post_id where c.id=p_comment_id;
 if not found or (v_author<>auth.uid() and not private.pv_channel_can_manage(v_channel)) then raise exception 'اجازه حذف این نظر را نداری.'; end if;
 delete from public.pv_channel_comments where id=p_comment_id; return true;
end;$$;

revoke all on function public.pv_channel_list(text),public.pv_channel_create(text,text,boolean,boolean),public.pv_channel_set_admin(uuid,uuid,boolean),public.pv_channel_update_settings(uuid,boolean,boolean),public.pv_channel_toggle_subscription(uuid,boolean),public.pv_channel_publish(uuid,text),public.pv_channel_delete_post(uuid),public.pv_channel_toggle_reaction(uuid,text),public.pv_channel_add_comment(uuid,text),public.pv_channel_delete_comment(uuid) from public,anon;
grant execute on function public.pv_channel_list(text),public.pv_channel_create(text,text,boolean,boolean),public.pv_channel_set_admin(uuid,uuid,boolean),public.pv_channel_update_settings(uuid,boolean,boolean),public.pv_channel_toggle_subscription(uuid,boolean),public.pv_channel_publish(uuid,text),public.pv_channel_delete_post(uuid),public.pv_channel_toggle_reaction(uuid,text),public.pv_channel_add_comment(uuid,text),public.pv_channel_delete_comment(uuid) to authenticated;
notify pgrst,'reload schema';
