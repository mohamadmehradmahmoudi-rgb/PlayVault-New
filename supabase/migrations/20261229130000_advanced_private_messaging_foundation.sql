-- PlayVault 2.2.0.0 — advanced private messaging data foundation.
-- This migration adds isolated, user-scoped storage for inbox folders, saved messages,
-- scheduled sends, expiring stories, view-once receipts and registered client devices.
-- Delivery workers and single-use media URLs must still be implemented server-side;
-- these tables alone do not claim those workflows are complete.

create table if not exists public.pv22_dm_folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 40),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, name),
  unique (id, user_id)
);
create index if not exists pv22_dm_folders_user_sort_idx
  on public.pv22_dm_folders(user_id, sort_order, created_at);

create table if not exists public.pv22_dm_folder_conversations (
  folder_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.pv22_conversations(id) on delete cascade,
  added_at timestamptz not null default now(),
  primary key(folder_id, conversation_id),
  foreign key(folder_id, user_id)
    references public.pv22_dm_folders(id, user_id) on delete cascade
);
create index if not exists pv22_dm_folder_conversations_user_idx
  on public.pv22_dm_folder_conversations(user_id, conversation_id);

create table if not exists public.pv22_dm_saved_messages (
  user_id uuid not null references auth.users(id) on delete cascade,
  message_id uuid not null references public.pv22_dm_messages(id) on delete cascade,
  saved_at timestamptz not null default now(),
  note text check (note is null or char_length(note) <= 500),
  primary key(user_id, message_id)
);
create index if not exists pv22_dm_saved_messages_recent_idx
  on public.pv22_dm_saved_messages(user_id, saved_at desc);

create table if not exists public.pv22_dm_scheduled_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  receiver_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.pv22_conversations(id) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  attachments jsonb not null default '[]'::jsonb
    check (jsonb_typeof(attachments) = 'array' and jsonb_array_length(attachments) <= 5),
  scheduled_for timestamptz not null check (scheduled_for > now()),
  status text not null default 'pending'
    check (status in ('pending','sent','cancelled','failed')),
  idempotency_key text not null check (char_length(idempotency_key) between 8 and 128),
  sent_message_id uuid references public.pv22_dm_messages(id) on delete set null,
  failure_code text check (failure_code is null or char_length(failure_code) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (sender_id <> receiver_id),
  unique(sender_id, idempotency_key)
);
create index if not exists pv22_dm_scheduled_due_idx
  on public.pv22_dm_scheduled_messages(scheduled_for, created_at)
  where status = 'pending';
create index if not exists pv22_dm_scheduled_sender_idx
  on public.pv22_dm_scheduled_messages(sender_id, created_at desc);

create table if not exists public.pv22_dm_stories (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  media_path text not null check (char_length(media_path) between 1 and 500),
  media_mime text not null check (media_mime in ('image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm')),
  caption text check (caption is null or char_length(caption) <= 500),
  visibility text not null default 'contacts' check (visibility in ('contacts','private')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  check (expires_at > created_at and expires_at <= created_at + interval '24 hours')
);
create index if not exists pv22_dm_stories_author_recent_idx
  on public.pv22_dm_stories(author_id, created_at desc);
create index if not exists pv22_dm_stories_expiry_idx
  on public.pv22_dm_stories(expires_at);

create table if not exists public.pv22_dm_story_views (
  story_id uuid not null references public.pv22_dm_stories(id) on delete cascade,
  viewer_id uuid not null references auth.users(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key(story_id, viewer_id),
  check (viewer_id is not null)
);

create table if not exists public.pv22_dm_view_once_receipts (
  message_id uuid not null references public.pv22_dm_messages(id) on delete cascade,
  viewer_id uuid not null references auth.users(id) on delete cascade,
  opened_at timestamptz not null default now(),
  primary key(message_id, viewer_id)
);

create table if not exists public.pv22_dm_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  device_label text not null check (char_length(btrim(device_label)) between 1 and 80),
  platform text not null check (platform in ('web','android','ios','windows')),
  device_key text not null check (char_length(device_key) between 16 and 160),
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  revoked_at timestamptz,
  unique(user_id, device_key)
);
create index if not exists pv22_dm_devices_active_idx
  on public.pv22_dm_devices(user_id, last_seen_at desc)
  where revoked_at is null;

alter table public.pv22_dm_folders enable row level security;
alter table public.pv22_dm_folder_conversations enable row level security;
alter table public.pv22_dm_saved_messages enable row level security;
alter table public.pv22_dm_scheduled_messages enable row level security;
alter table public.pv22_dm_stories enable row level security;
alter table public.pv22_dm_story_views enable row level security;
alter table public.pv22_dm_view_once_receipts enable row level security;
alter table public.pv22_dm_devices enable row level security;

revoke all on public.pv22_dm_folders, public.pv22_dm_folder_conversations,
  public.pv22_dm_saved_messages, public.pv22_dm_scheduled_messages,
  public.pv22_dm_stories, public.pv22_dm_story_views,
  public.pv22_dm_view_once_receipts, public.pv22_dm_devices
from anon, authenticated;

grant select, insert, update, delete on public.pv22_dm_folders to authenticated;
grant select, insert, delete on public.pv22_dm_folder_conversations to authenticated;
grant select, insert, update, delete on public.pv22_dm_saved_messages to authenticated;
grant select, insert, delete on public.pv22_dm_scheduled_messages to authenticated;
grant select, insert, delete on public.pv22_dm_stories to authenticated;
grant select, insert on public.pv22_dm_story_views to authenticated;
grant select, insert on public.pv22_dm_view_once_receipts to authenticated;
grant select, insert, update on public.pv22_dm_devices to authenticated;

drop policy if exists pv22_dm_folders_self on public.pv22_dm_folders;
create policy pv22_dm_folders_self on public.pv22_dm_folders
for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists pv22_dm_folder_conversations_self on public.pv22_dm_folder_conversations;
create policy pv22_dm_folder_conversations_self on public.pv22_dm_folder_conversations
for all to authenticated
using (
  user_id = (select auth.uid())
  and private.pv_dm_is_participant(conversation_id, (select auth.uid()))
)
with check (
  user_id = (select auth.uid())
  and private.pv_dm_is_participant(conversation_id, (select auth.uid()))
  and exists (
    select 1 from public.pv22_dm_folders f
    where f.id = folder_id and f.user_id = (select auth.uid())
  )
);

drop policy if exists pv22_dm_saved_messages_self on public.pv22_dm_saved_messages;
create policy pv22_dm_saved_messages_self on public.pv22_dm_saved_messages
for all to authenticated
using (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.pv22_dm_messages m
    join public.pv22_participants p on p.conversation_id = m.conversation_id
    where m.id = message_id and p.user_id = (select auth.uid())
      and m.deleted_for_everyone_at is null
      and not exists (
        select 1 from public.pv22_dm_hidden_messages h
        where h.message_id = m.id and h.user_id = (select auth.uid())
      )
  )
)
with check (
  user_id = (select auth.uid())
  and exists (
    select 1 from public.pv22_dm_messages m
    join public.pv22_participants p on p.conversation_id = m.conversation_id
    where m.id = message_id and p.user_id = (select auth.uid())
      and m.deleted_for_everyone_at is null
  )
);

drop policy if exists pv22_dm_scheduled_sender_only on public.pv22_dm_scheduled_messages;
create policy pv22_dm_scheduled_sender_only on public.pv22_dm_scheduled_messages
for all to authenticated
using (sender_id = (select auth.uid()))
with check (
  sender_id = (select auth.uid())
  and private.pv_dm_is_participant(conversation_id, (select auth.uid()))
  and exists (
    select 1 from public.pv22_participants p
    where p.conversation_id = pv22_dm_scheduled_messages.conversation_id
      and p.user_id = pv22_dm_scheduled_messages.receiver_id
  )
  and not exists (
    select 1 from public.pv22_user_blocks b
    where (b.blocker_id = sender_id and b.blocked_id = receiver_id)
       or (b.blocker_id = receiver_id and b.blocked_id = sender_id)
  )
);

drop policy if exists pv22_dm_stories_contacts_read on public.pv22_dm_stories;
create policy pv22_dm_stories_contacts_read on public.pv22_dm_stories
for select to authenticated
using (
  author_id = (select auth.uid())
  or (
    visibility = 'contacts'
    and expires_at > now()
    and private.pv_dm_users_share_conversation((select auth.uid()), author_id)
  )
);
drop policy if exists pv22_dm_stories_owner_insert on public.pv22_dm_stories;
create policy pv22_dm_stories_owner_insert on public.pv22_dm_stories
for insert to authenticated
with check (
  author_id = (select auth.uid())
  and expires_at > now()
  and expires_at <= now() + interval '24 hours'
);

drop policy if exists pv22_dm_story_views_participant on public.pv22_dm_story_views;
create policy pv22_dm_story_views_participant on public.pv22_dm_story_views
for all to authenticated
using (
  viewer_id = (select auth.uid())
  and exists (
    select 1 from public.pv22_dm_stories s
    where s.id = story_id and s.expires_at > now()
      and s.author_id <> (select auth.uid())
      and s.visibility = 'contacts'
      and private.pv_dm_users_share_conversation((select auth.uid()), s.author_id)
  )
)
with check (
  viewer_id = (select auth.uid())
  and exists (
    select 1 from public.pv22_dm_stories s
    where s.id = story_id and s.expires_at > now()
      and s.author_id <> (select auth.uid())
      and s.visibility = 'contacts'
      and private.pv_dm_users_share_conversation((select auth.uid()), s.author_id)
  )
);

drop policy if exists pv22_dm_view_once_receipts_viewer on public.pv22_dm_view_once_receipts;
create policy pv22_dm_view_once_receipts_viewer on public.pv22_dm_view_once_receipts
for insert to authenticated
with check (
  viewer_id = (select auth.uid())
  and exists (
    select 1 from public.pv22_dm_messages m
    join public.pv22_participants p on p.conversation_id = m.conversation_id
    where m.id = message_id and p.user_id = (select auth.uid())
      and m.sender_id <> (select auth.uid())
      and m.deleted_for_everyone_at is null
  )
);

drop policy if exists pv22_dm_view_once_receipts_read_participants on public.pv22_dm_view_once_receipts;
create policy pv22_dm_view_once_receipts_read_participants on public.pv22_dm_view_once_receipts
for select to authenticated
using (
  exists (
    select 1 from public.pv22_dm_messages m
    join public.pv22_participants p on p.conversation_id = m.conversation_id
    where m.id = message_id and p.user_id = (select auth.uid())
  )
);

drop policy if exists pv22_dm_devices_self on public.pv22_dm_devices;
create policy pv22_dm_devices_self on public.pv22_dm_devices
for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

do $$
declare v_table text;
begin
  foreach v_table in array array[
    'pv22_dm_folders','pv22_dm_folder_conversations','pv22_dm_saved_messages',
    'pv22_dm_scheduled_messages','pv22_dm_stories','pv22_dm_story_views',
    'pv22_dm_view_once_receipts','pv22_dm_devices'
  ] loop
    execute format('drop policy if exists pv_emergency_guard on public.%I', v_table);
    execute format(
      'create policy pv_emergency_guard on public.%I as restrictive for all to anon, authenticated using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed())',
      v_table
    );
  end loop;
end $$;

comment on table public.pv22_dm_scheduled_messages is
  'Queued private messages. A trusted server worker must claim and deliver pending rows atomically; clients cannot mark messages sent.';
comment on table public.pv22_dm_stories is
  '24-hour contact stories. Media access must additionally pass a private storage scan gate.';
comment on table public.pv22_dm_view_once_receipts is
  'View-once audit receipts only. Single-use media delivery requires a server-minted one-time URL and is not implemented by this table.';
comment on table public.pv22_dm_devices is
  'Registered client devices for future multi-device sync. This table is not an end-to-end encryption implementation.';
