-- PlayVault channel professional capabilities: pinning, edits, views, notification preferences, polls and reports.

-- Apply the same account/sanction gate to reads as to writes.
create or replace function private.pv_channel_can_read(p_channel_id uuid)
returns boolean language sql stable security definer set search_path=''
as $$
 select private.pv_channel_actor_allowed()
   and exists(select 1 from public.pv_channels c where c.id=p_channel_id and c.is_active);
$$;

drop policy if exists pv_channel_safe_mode_lock on public.pv_channels;
create policy pv_channel_safe_mode_lock on public.pv_channels as restrictive for all to authenticated
 using(private.pv_channel_actor_allowed()) with check(private.pv_channel_actor_allowed());
drop policy if exists pv_channel_admins_safe_mode_lock on public.pv_channel_admins;
create policy pv_channel_admins_safe_mode_lock on public.pv_channel_admins as restrictive for all to authenticated
 using(private.pv_channel_actor_allowed()) with check(private.pv_channel_actor_allowed());
drop policy if exists pv_channel_subscribers_safe_mode_lock on public.pv_channel_subscribers;
create policy pv_channel_subscribers_safe_mode_lock on public.pv_channel_subscribers as restrictive for all to authenticated
 using(private.pv_channel_actor_allowed()) with check(private.pv_channel_actor_allowed());
drop policy if exists pv_channel_posts_safe_mode_lock on public.pv_channel_posts;
create policy pv_channel_posts_safe_mode_lock on public.pv_channel_posts as restrictive for all to authenticated
 using(private.pv_channel_actor_allowed()) with check(private.pv_channel_actor_allowed());
drop policy if exists pv_channel_comments_safe_mode_lock on public.pv_channel_comments;
create policy pv_channel_comments_safe_mode_lock on public.pv_channel_comments as restrictive for all to authenticated
 using(private.pv_channel_actor_allowed()) with check(private.pv_channel_actor_allowed());
drop policy if exists pv_channel_reactions_safe_mode_lock on public.pv_channel_reactions;
create policy pv_channel_reactions_safe_mode_lock on public.pv_channel_reactions as restrictive for all to authenticated
 using(private.pv_channel_actor_allowed()) with check(private.pv_channel_actor_allowed());

alter table public.pv_channels
  add column if not exists category text not null default 'عمومی'
    check (char_length(category) between 2 and 32),
  add column if not exists avatar_path text,
  add column if not exists cover_path text,
  add column if not exists verified_at timestamptz,
  add column if not exists pinned_post_id uuid;

alter table public.pv_channel_posts
  add column if not exists edited_at timestamptz,
  add column if not exists media jsonb not null default '[]'::jsonb
    check (jsonb_typeof(media) = 'array' and jsonb_array_length(media) <= 8);

alter table public.pv_channels
  drop constraint if exists pv_channels_pinned_post_fk;
alter table public.pv_channels
  add constraint pv_channels_pinned_post_fk
  foreign key (pinned_post_id) references public.pv_channel_posts(id) on delete set null;

create table if not exists public.pv_channel_post_views (
  post_id uuid not null references public.pv_channel_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  first_viewed_at timestamptz not null default now(),
  primary key(post_id,user_id)
);
create index if not exists pv_channel_post_views_post_idx on public.pv_channel_post_views(post_id);

create table if not exists public.pv_channel_notification_preferences (
  channel_id uuid not null references public.pv_channels(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  notifications_enabled boolean not null default true,
  updated_at timestamptz not null default now(),
  primary key(channel_id,user_id)
);

create table if not exists public.pv_channel_polls (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.pv_channels(id) on delete cascade,
  post_id uuid not null unique references public.pv_channel_posts(id) on delete cascade,
  question text not null check(char_length(btrim(question)) between 3 and 180),
  options jsonb not null check(jsonb_typeof(options)='array' and jsonb_array_length(options) between 2 and 6),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  ends_at timestamptz,
  closed_at timestamptz
);
create index if not exists pv_channel_polls_channel_idx on public.pv_channel_polls(channel_id,created_at desc);

create table if not exists public.pv_channel_poll_votes (
  poll_id uuid not null references public.pv_channel_polls(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  option_index smallint not null check(option_index between 0 and 5),
  created_at timestamptz not null default now(),
  primary key(poll_id,user_id)
);

create table if not exists public.pv_channel_reports (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references public.pv_channels(id) on delete cascade,
  post_id uuid references public.pv_channel_posts(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check(char_length(btrim(reason)) between 3 and 500),
  status text not null default 'open' check(status in ('open','reviewing','resolved','dismissed')),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists pv_channel_reports_open_idx on public.pv_channel_reports(status,created_at) where status='open';

create table if not exists public.pv_channel_audit_log (
  id bigint generated always as identity primary key,
  channel_id uuid not null references public.pv_channels(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null check(char_length(action) between 2 and 50),
  target_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists pv_channel_audit_channel_created_idx on public.pv_channel_audit_log(channel_id,created_at desc);

alter table public.pv_channel_post_views enable row level security;
alter table public.pv_channel_notification_preferences enable row level security;
alter table public.pv_channel_polls enable row level security;
alter table public.pv_channel_poll_votes enable row level security;
alter table public.pv_channel_reports enable row level security;
alter table public.pv_channel_audit_log enable row level security;

revoke all on table public.pv_channel_post_views, public.pv_channel_notification_preferences,
  public.pv_channel_polls, public.pv_channel_poll_votes, public.pv_channel_reports,
  public.pv_channel_audit_log from public, anon, authenticated;

create or replace function public.pv_channel_record_view(p_post_id uuid)
returns bigint language plpgsql security definer set search_path=''
as $$
declare v_channel uuid; v_count bigint;
begin
 if auth.uid() is null or not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 select channel_id into v_channel from public.pv_channel_posts where id=p_post_id;
 if not found or not private.pv_channel_can_read(v_channel) then raise exception 'پست در دسترس نیست.'; end if;
 if exists(select 1 from public.pv_channel_subscribers where channel_id=v_channel and user_id=auth.uid())
   or private.pv_channel_can_manage(v_channel) then
   insert into public.pv_channel_post_views(post_id,user_id) values(p_post_id,auth.uid()) on conflict do nothing;
 end if;
 select count(*) into v_count from public.pv_channel_post_views where post_id=p_post_id;
 return v_count;
end; $$;

create or replace function public.pv_channel_pin_post(p_channel_id uuid,p_post_id uuid)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 if not private.pv_channel_actor_allowed() or not private.pv_channel_can_manage(p_channel_id) then raise exception 'دسترسی مدیریت کانال تأیید نشد.'; end if;
 if p_post_id is not null and not exists(select 1 from public.pv_channel_posts where id=p_post_id and channel_id=p_channel_id) then raise exception 'پست متعلق به این کانال نیست.'; end if;
 update public.pv_channels set pinned_post_id=p_post_id where id=p_channel_id and is_active;
 if not found then raise exception 'کانال پیدا نشد.'; end if;
 insert into public.pv_channel_audit_log(channel_id,actor_id,action,target_id)
 values(p_channel_id,auth.uid(),case when p_post_id is null then 'unpin_post' else 'pin_post' end,p_post_id);
 return true;
end; $$;

create or replace function public.pv_channel_edit_post(p_post_id uuid,p_body text)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_channel uuid; v_body text:=btrim(coalesce(p_body,''));
begin
 if not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 select channel_id into v_channel from public.pv_channel_posts where id=p_post_id;
 if not found or not private.pv_channel_can_manage(v_channel) then raise exception 'فقط مالک یا مدیر کانال می‌تواند پست را ویرایش کند.'; end if;
 if char_length(v_body) not between 1 and 4000 then raise exception 'متن پست باید ۱ تا ۴۰۰۰ نویسه باشد.'; end if;
 update public.pv_channel_posts set body=v_body,edited_at=now() where id=p_post_id;
 insert into public.pv_channel_audit_log(channel_id,actor_id,action,target_id)
 values(v_channel,auth.uid(),'edit_post',p_post_id);
 return true;
end; $$;


create policy pv_channel_notification_preferences_read_own
 on public.pv_channel_notification_preferences for select to authenticated
 using(user_id=(select auth.uid()));
grant select on table public.pv_channel_notification_preferences to authenticated;
drop policy if exists pv_channel_notification_preferences_safe_mode on public.pv_channel_notification_preferences;
create policy pv_channel_notification_preferences_safe_mode on public.pv_channel_notification_preferences as restrictive for select to authenticated using(private.pv_channel_actor_allowed());

create or replace function public.pv_channel_get_notifications(p_channel_id uuid)
returns boolean language sql stable set search_path=''
as $$
 select coalesce((select notifications_enabled from public.pv_channel_notification_preferences
   where channel_id=p_channel_id and user_id=auth.uid()),true)
 where auth.uid() is not null and private.pv_channel_actor_allowed()
   and (exists(select 1 from public.pv_channel_subscribers where channel_id=p_channel_id and user_id=auth.uid())
     or private.pv_channel_can_manage(p_channel_id));
$$;

create or replace function public.pv_channel_set_notifications(p_channel_id uuid,p_enabled boolean)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 if auth.uid() is null or not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 if not exists(select 1 from public.pv_channel_subscribers where channel_id=p_channel_id and user_id=auth.uid())
   and not private.pv_channel_can_manage(p_channel_id) then raise exception 'ابتدا کانال را دنبال کن.'; end if;
 insert into public.pv_channel_notification_preferences(channel_id,user_id,notifications_enabled,updated_at)
 values(p_channel_id,auth.uid(),coalesce(p_enabled,true),now())
 on conflict(channel_id,user_id) do update set notifications_enabled=excluded.notifications_enabled,updated_at=now();
 return coalesce(p_enabled,true);
end; $$;

create or replace function public.pv_channel_create_poll(p_channel_id uuid,p_question text,p_options jsonb,p_ends_at timestamptz default null)
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_post uuid; v_poll uuid; v_clean jsonb;
begin
 if not private.pv_channel_actor_allowed() or not private.pv_channel_can_manage(p_channel_id) then raise exception 'فقط مالک یا مدیر کانال می‌تواند نظرسنجی بسازد.'; end if;
 if char_length(btrim(coalesce(p_question,''))) not between 3 and 180
   or jsonb_typeof(p_options)<>'array' or jsonb_array_length(p_options) not between 2 and 6 then raise exception 'پرسش یا گزینه‌های نظرسنجی معتبر نیست.'; end if;
 if exists(select 1 from jsonb_array_elements_text(p_options) as opt(value) where char_length(btrim(value)) not between 1 and 80) then raise exception 'هر گزینه باید ۱ تا ۸۰ نویسه باشد.'; end if;
 select jsonb_agg(to_jsonb(btrim(value))) into v_clean from jsonb_array_elements_text(p_options) as opt(value);
 if (select count(distinct value) from jsonb_array_elements_text(v_clean))<>jsonb_array_length(v_clean) then raise exception 'گزینه‌های تکراری مجاز نیستند.'; end if;
 if p_ends_at is not null and p_ends_at<=now() then raise exception 'زمان پایان باید در آینده باشد.'; end if;
 insert into public.pv_channel_posts(channel_id,author_id,body) values(p_channel_id,auth.uid(),btrim(p_question)) returning id into v_post;
 insert into public.pv_channel_polls(channel_id,post_id,question,options,created_by,ends_at)
 values(p_channel_id,v_post,btrim(p_question),v_clean,auth.uid(),p_ends_at) returning id into v_poll;
 insert into public.pv_channel_audit_log(channel_id,actor_id,action,target_id)
 values(p_channel_id,auth.uid(),'create_poll',v_poll);
 return v_poll;
end; $$;

create or replace function public.pv_channel_vote_poll(p_poll_id uuid,p_option_index smallint)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_channel uuid; v_count integer; v_end timestamptz; v_closed timestamptz;
begin
 if auth.uid() is null or not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 select channel_id,jsonb_array_length(options),ends_at,closed_at into v_channel,v_count,v_end,v_closed
 from public.pv_channel_polls where id=p_poll_id;
 if not found or p_option_index<0 or p_option_index>=v_count or v_closed is not null or (v_end is not null and v_end<=now()) then raise exception 'نظرسنجی بسته یا گزینه نامعتبر است.'; end if;
 if not exists(select 1 from public.pv_channel_subscribers where channel_id=v_channel and user_id=auth.uid())
   and not private.pv_channel_can_manage(v_channel) then raise exception 'برای رأی دادن ابتدا کانال را دنبال کن.'; end if;
 insert into public.pv_channel_poll_votes(poll_id,user_id,option_index) values(p_poll_id,auth.uid(),p_option_index)
 on conflict(poll_id,user_id) do update set option_index=excluded.option_index,created_at=now();
 return true;
end; $$;

create or replace function public.pv_channel_report_post(p_post_id uuid,p_reason text)
returns uuid language plpgsql security definer set search_path=''
as $$
declare v_channel uuid; v_id uuid;
begin
 if auth.uid() is null or not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 if char_length(btrim(coalesce(p_reason,''))) not between 3 and 500 then raise exception 'دلیل گزارش باید ۳ تا ۵۰۰ نویسه باشد.'; end if;
 select channel_id into v_channel from public.pv_channel_posts where id=p_post_id;
 if not found then raise exception 'پست پیدا نشد.'; end if;
 if exists(select 1 from public.pv_channel_reports where post_id=p_post_id and reporter_id=auth.uid() and status in ('open','reviewing')) then raise exception 'این پست را قبلاً گزارش کرده‌ای.'; end if;
 insert into public.pv_channel_reports(channel_id,post_id,reporter_id,reason) values(v_channel,p_post_id,auth.uid(),btrim(p_reason)) returning id into v_id;
 return v_id;
end; $$;

create or replace function public.pv_channel_review_report(p_report_id uuid,p_status text)
returns boolean language plpgsql security definer set search_path=''
as $$
declare v_channel uuid;
begin
 if not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 if p_status not in ('reviewing','resolved','dismissed') then raise exception 'وضعیت گزارش معتبر نیست.'; end if;
 select channel_id into v_channel from public.pv_channel_reports where id=p_report_id;
 if not found or not private.pv_channel_can_manage(v_channel) then raise exception 'فقط مدیران کانال می‌توانند گزارش را بررسی کنند.'; end if;
 update public.pv_channel_reports set status=p_status,reviewed_by=auth.uid(),reviewed_at=now() where id=p_report_id;
 insert into public.pv_channel_audit_log(channel_id,actor_id,action,target_id,details)
 values(v_channel,auth.uid(),'review_report',p_report_id,jsonb_build_object('status',p_status));
 return true;
end; $$;

create or replace function public.pv_channel_poll_results(p_poll_id uuid)
returns jsonb language plpgsql stable security definer set search_path=''
as $$
declare v_channel uuid; v_options jsonb; v_votes jsonb;
begin
 select channel_id,options into v_channel,v_options from public.pv_channel_polls where id=p_poll_id;
 if not found or not private.pv_channel_can_read(v_channel) then raise exception 'نظرسنجی در دسترس نیست.'; end if;
 select coalesce(jsonb_agg(jsonb_build_object('option_index',i,'label',v_options->>i,'votes',coalesce(v.cnt,0)) order by i),'[]'::jsonb)
 into v_votes
 from generate_series(0,jsonb_array_length(v_options)-1) i
 left join (select option_index,count(*) cnt from public.pv_channel_poll_votes where poll_id=p_poll_id group by option_index) v on v.option_index=i;
 return jsonb_build_object('question',(select question from public.pv_channel_polls where id=p_poll_id),
   'options',v_votes,'total',(select count(*) from public.pv_channel_poll_votes where poll_id=p_poll_id),
   'my_vote',(select option_index from public.pv_channel_poll_votes where poll_id=p_poll_id and user_id=auth.uid()));
end; $$;



create or replace function public.pv_channel_record_views(p_channel_id uuid,p_post_ids uuid[])
returns integer language plpgsql security definer set search_path=''
as $$
declare v_rows integer;
begin
 if auth.uid() is null or not private.pv_channel_actor_allowed() then raise exception 'حساب مجاز نیست یا Safe Mode فعال است.'; end if;
 if not private.pv_channel_can_read(p_channel_id)
   or (not exists(select 1 from public.pv_channel_subscribers where channel_id=p_channel_id and user_id=auth.uid())
       and not private.pv_channel_can_manage(p_channel_id)) then
   raise exception 'برای ثبت بازدید باید کانال را دنبال کنی.';
 end if;
 insert into public.pv_channel_post_views(post_id,user_id)
 select p.id,auth.uid() from public.pv_channel_posts p
 where p.channel_id=p_channel_id and p.id=any(coalesce(p_post_ids,'{}'::uuid[]))
 on conflict(post_id,user_id) do nothing;
 get diagnostics v_rows=row_count;
 return v_rows;
end; $$;

create or replace function public.pv_channel_post_stats(p_channel_id uuid)
returns table(post_id uuid,view_count bigint,is_pinned boolean,edited_at timestamptz,poll_id uuid,poll_question text,poll_options jsonb)
language sql stable security definer set search_path=''
as $$
 select p.id,
   (select count(*) from public.pv_channel_post_views v where v.post_id=p.id),
   c.pinned_post_id=p.id,p.edited_at,pl.id,pl.question,pl.options
 from public.pv_channel_posts p
 join public.pv_channels c on c.id=p.channel_id
 left join public.pv_channel_polls pl on pl.post_id=p.id
 where p.channel_id=p_channel_id and c.is_active and private.pv_channel_can_read(p_channel_id)
 order by p.created_at desc limit 50;
$$;

revoke all on function public.pv_channel_record_views(uuid,uuid[]),public.pv_channel_post_stats(uuid),public.pv_channel_record_view(uuid),public.pv_channel_pin_post(uuid,uuid),
 public.pv_channel_edit_post(uuid,text),public.pv_channel_set_notifications(uuid,boolean),public.pv_channel_get_notifications(uuid),
 public.pv_channel_create_poll(uuid,text,jsonb,timestamptz),public.pv_channel_vote_poll(uuid,smallint),
 public.pv_channel_report_post(uuid,text),public.pv_channel_review_report(uuid,text),
 public.pv_channel_poll_results(uuid) from public,anon;
grant execute on function public.pv_channel_record_views(uuid,uuid[]),public.pv_channel_post_stats(uuid),public.pv_channel_record_view(uuid),public.pv_channel_pin_post(uuid,uuid),
 public.pv_channel_edit_post(uuid,text),public.pv_channel_set_notifications(uuid,boolean),
 public.pv_channel_create_poll(uuid,text,jsonb,timestamptz),public.pv_channel_vote_poll(uuid,smallint),
 public.pv_channel_report_post(uuid,text),public.pv_channel_review_report(uuid,text),
 public.pv_channel_poll_results(uuid) to authenticated;
notify pgrst,'reload schema';

-- Internal-only tables intentionally have no direct API policies or table grants.
-- Access is exposed only through authenticated RPCs with auth.uid(), membership and Safe Mode checks.
-- Explicitly restrict direct RPC entry points to authenticated sessions.
revoke execute on function public.pv_channel_record_view(uuid),public.pv_channel_pin_post(uuid,uuid),
 public.pv_channel_edit_post(uuid,text),public.pv_channel_set_notifications(uuid,boolean),
 public.pv_channel_get_notifications(uuid),public.pv_channel_create_poll(uuid,text,jsonb,timestamptz),
 public.pv_channel_vote_poll(uuid,smallint),public.pv_channel_report_post(uuid,text),
 public.pv_channel_review_report(uuid,text),public.pv_channel_poll_results(uuid),
 public.pv_channel_record_views(uuid,uuid[]),public.pv_channel_post_stats(uuid)
 from public,anon,authenticated;
grant execute on function public.pv_channel_record_view(uuid),public.pv_channel_pin_post(uuid,uuid),
 public.pv_channel_edit_post(uuid,text),public.pv_channel_set_notifications(uuid,boolean),
 public.pv_channel_get_notifications(uuid),public.pv_channel_create_poll(uuid,text,jsonb,timestamptz),
 public.pv_channel_vote_poll(uuid,smallint),public.pv_channel_report_post(uuid,text),
 public.pv_channel_review_report(uuid,text),public.pv_channel_poll_results(uuid),
 public.pv_channel_record_views(uuid,uuid[]),public.pv_channel_post_stats(uuid)
 to authenticated;

-- Per-function ACL declarations for migration scanners and explicit least privilege.
revoke execute on function public.pv_channel_record_view(uuid) from public,anon,authenticated;
grant execute on function public.pv_channel_record_view(uuid) to authenticated;
revoke execute on function public.pv_channel_pin_post(uuid,uuid) from public,anon,authenticated;
grant execute on function public.pv_channel_pin_post(uuid,uuid) to authenticated;
revoke execute on function public.pv_channel_edit_post(uuid,text) from public,anon,authenticated;
grant execute on function public.pv_channel_edit_post(uuid,text) to authenticated;
revoke execute on function public.pv_channel_set_notifications(uuid,boolean) from public,anon,authenticated;
grant execute on function public.pv_channel_set_notifications(uuid,boolean) to authenticated;
revoke execute on function public.pv_channel_get_notifications(uuid) from public,anon,authenticated;
grant execute on function public.pv_channel_get_notifications(uuid) to authenticated;
revoke execute on function public.pv_channel_create_poll(uuid,text,jsonb,timestamptz) from public,anon,authenticated;
grant execute on function public.pv_channel_create_poll(uuid,text,jsonb,timestamptz) to authenticated;
revoke execute on function public.pv_channel_vote_poll(uuid,smallint) from public,anon,authenticated;
grant execute on function public.pv_channel_vote_poll(uuid,smallint) to authenticated;
revoke execute on function public.pv_channel_report_post(uuid,text) from public,anon,authenticated;
grant execute on function public.pv_channel_report_post(uuid,text) to authenticated;
revoke execute on function public.pv_channel_review_report(uuid,text) from public,anon,authenticated;
grant execute on function public.pv_channel_review_report(uuid,text) to authenticated;
revoke execute on function public.pv_channel_poll_results(uuid) from public,anon,authenticated;
grant execute on function public.pv_channel_poll_results(uuid) to authenticated;
revoke execute on function public.pv_channel_record_views(uuid,uuid[]) from public,anon,authenticated;
grant execute on function public.pv_channel_record_views(uuid,uuid[]) to authenticated;
revoke execute on function public.pv_channel_post_stats(uuid) from public,anon,authenticated;
grant execute on function public.pv_channel_post_stats(uuid) to authenticated;
