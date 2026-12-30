-- PlayVault private messaging capability foundation.
-- Staged only: do not apply to production until a reviewed staging replay succeeds.
begin;

create table if not exists public.pv_contact_shares (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 100),
  phone text,
  email text,
  share_phone boolean not null default false,
  share_email boolean not null default false,
  consented_at timestamptz not null default now(),
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  constraint pv_contact_shares_not_self check (owner_id <> recipient_id),
  constraint pv_contact_shares_phone_consent check (share_phone = (phone is not null)),
  constraint pv_contact_shares_email_consent check (share_email = (email is not null))
);
create index if not exists pv_contact_shares_owner_idx on public.pv_contact_shares(owner_id, created_at desc);
create index if not exists pv_contact_shares_recipient_idx on public.pv_contact_shares(recipient_id, created_at desc);
alter table public.pv_contact_shares enable row level security;
revoke all on public.pv_contact_shares from anon;
grant select, insert, update, delete on public.pv_contact_shares to authenticated;
drop policy if exists pv_contact_shares_read_participants on public.pv_contact_shares;
create policy pv_contact_shares_read_participants on public.pv_contact_shares
for select to authenticated
using ((select auth.uid()) = owner_id or ((select auth.uid()) = recipient_id and revoked_at is null));
drop policy if exists pv_contact_shares_owner_insert on public.pv_contact_shares;
create policy pv_contact_shares_owner_insert on public.pv_contact_shares
for insert to authenticated
with check ((select auth.uid()) = owner_id and owner_id <> recipient_id and consented_at <= now() + interval '1 minute');
drop policy if exists pv_contact_shares_owner_update on public.pv_contact_shares;
create policy pv_contact_shares_owner_update on public.pv_contact_shares
for update to authenticated
using ((select auth.uid()) = owner_id)
with check ((select auth.uid()) = owner_id);
drop policy if exists pv_contact_shares_owner_delete on public.pv_contact_shares;
create policy pv_contact_shares_owner_delete on public.pv_contact_shares
for delete to authenticated
using ((select auth.uid()) = owner_id);

create table if not exists public.pv_stories (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  caption text not null default '' check (char_length(caption) <= 500),
  media_path text not null unique,
  media_type text not null check (media_type in ('image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm')),
  audience_user_ids uuid[] not null default '{}'::uuid[],
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours'),
  deleted_at timestamptz,
  constraint pv_stories_expiry_window check (expires_at > created_at and expires_at <= created_at + interval '7 days'),
  constraint pv_stories_owner_path check (media_path like owner_id::text || '/' || id::text || '/%')
);
create index if not exists pv_stories_owner_created_idx on public.pv_stories(owner_id, created_at desc);
create index if not exists pv_stories_expiry_idx on public.pv_stories(expires_at) where deleted_at is null;
create index if not exists pv_stories_audience_gin_idx on public.pv_stories using gin(audience_user_ids);
alter table public.pv_stories enable row level security;
revoke all on public.pv_stories from anon;
grant select, insert, update, delete on public.pv_stories to authenticated;
drop policy if exists pv_stories_read_audience on public.pv_stories;
create policy pv_stories_read_audience on public.pv_stories
for select to authenticated
using (
  deleted_at is null and expires_at > now()
  and ((select auth.uid()) = owner_id or (select auth.uid()) = any(audience_user_ids))
);
drop policy if exists pv_stories_owner_insert on public.pv_stories;
create policy pv_stories_owner_insert on public.pv_stories
for insert to authenticated
with check ((select auth.uid()) = owner_id and cardinality(audience_user_ids) <= 500);
drop policy if exists pv_stories_owner_update on public.pv_stories;
create policy pv_stories_owner_update on public.pv_stories
for update to authenticated
using ((select auth.uid()) = owner_id)
with check ((select auth.uid()) = owner_id and cardinality(audience_user_ids) <= 500);
drop policy if exists pv_stories_owner_delete on public.pv_stories;
create policy pv_stories_owner_delete on public.pv_stories
for delete to authenticated
using ((select auth.uid()) = owner_id);

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values
 ('pv-stories','pv-stories',false,52428800,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm']),
 ('pv-view-once','pv-view-once',false,26214400,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','application/pdf'])
on conflict (id) do update set public=false;

drop policy if exists pv_stories_storage_insert_owner on storage.objects;
create policy pv_stories_storage_insert_owner on storage.objects
for insert to authenticated
with check (bucket_id = 'pv-stories' and (storage.foldername(name))[1] = (select auth.uid())::text);
drop policy if exists pv_stories_storage_select_audience on storage.objects;
create policy pv_stories_storage_select_audience on storage.objects
for select to authenticated
using (
 bucket_id = 'pv-stories' and exists (
   select 1 from public.pv_stories s
   where s.media_path = storage.objects.name
     and s.deleted_at is null and s.expires_at > now()
     and (s.owner_id = (select auth.uid()) or (select auth.uid()) = any(s.audience_user_ids))
 )
);
drop policy if exists pv_stories_storage_delete_owner on storage.objects;
create policy pv_stories_storage_delete_owner on storage.objects
for delete to authenticated
using (bucket_id = 'pv-stories' and (storage.foldername(name))[1] = (select auth.uid())::text);

create table if not exists public.pv_view_once_media (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  mime_type text not null check (mime_type in ('image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','application/pdf')),
  byte_size bigint not null check (byte_size between 1 and 26214400),
  claimed_at timestamptz,
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now(),
  constraint pv_view_once_not_self check (sender_id <> recipient_id),
  constraint pv_view_once_sender_path check (storage_path like sender_id::text || '/%')
);
create index if not exists pv_view_once_recipient_idx on public.pv_view_once_media(recipient_id, expires_at) where claimed_at is null;
alter table public.pv_view_once_media enable row level security;
revoke all on public.pv_view_once_media from anon;
grant select, insert, delete on public.pv_view_once_media to authenticated;
drop policy if exists pv_view_once_sender_read on public.pv_view_once_media;
create policy pv_view_once_sender_read on public.pv_view_once_media
for select to authenticated using ((select auth.uid()) = sender_id);
drop policy if exists pv_view_once_sender_insert on public.pv_view_once_media;
create policy pv_view_once_sender_insert on public.pv_view_once_media
for insert to authenticated
with check ((select auth.uid()) = sender_id and sender_id <> recipient_id);
drop policy if exists pv_view_once_sender_delete on public.pv_view_once_media;
create policy pv_view_once_sender_delete on public.pv_view_once_media
for delete to authenticated using ((select auth.uid()) = sender_id);
drop policy if exists pv_view_once_storage_insert_sender on storage.objects;
create policy pv_view_once_storage_insert_sender on storage.objects
for insert to authenticated
with check (bucket_id = 'pv-view-once' and (storage.foldername(name))[1] = (select auth.uid())::text);
-- Intentionally no authenticated SELECT policy on pv-view-once: bytes are delivered only through the atomic Edge Function.

create or replace function public.pv_claim_view_once_media(p_media_id uuid, p_recipient_id uuid)
returns table(storage_path text, mime_type text, byte_size bigint)
language plpgsql
security definer
set search_path = pg_catalog, public, pg_temp
as $$
begin
  if current_setting('request.jwt.claim.role', true) <> 'service_role' then
    raise exception 'service role required' using errcode = '42501';
  end if;
  return query
  update public.pv_view_once_media m
     set claimed_at = clock_timestamp()
   where m.id = p_media_id
     and m.recipient_id = p_recipient_id
     and m.claimed_at is null
     and m.expires_at > clock_timestamp()
  returning m.storage_path, m.mime_type, m.byte_size;
end;
$$;
revoke all on function public.pv_claim_view_once_media(uuid,uuid) from public, anon, authenticated;
grant execute on function public.pv_claim_view_once_media(uuid,uuid) to service_role;

create table if not exists public.pv_user_devices (
  device_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  device_label text not null default 'دستگاه جدید' check (char_length(device_label) between 1 and 80),
  platform text not null default 'web' check (platform in ('web','android','ios','windows','unknown')),
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  revoked_at timestamptz,
  primary key(user_id, device_id)
);
create index if not exists pv_user_devices_active_idx on public.pv_user_devices(user_id,last_seen_at desc) where revoked_at is null;
alter table public.pv_user_devices enable row level security;
revoke all on public.pv_user_devices from anon;
grant select, insert, update on public.pv_user_devices to authenticated;
drop policy if exists pv_user_devices_owner_all on public.pv_user_devices;
create policy pv_user_devices_owner_all on public.pv_user_devices
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create or replace function public.pv_is_device_active(p_device_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = pg_catalog, public
as $$
 select exists(
   select 1 from public.pv_user_devices d
   where d.user_id = (select auth.uid())
     and d.device_id = p_device_id
     and d.revoked_at is null
 );
$$;
revoke all on function public.pv_is_device_active(uuid) from public, anon;
grant execute on function public.pv_is_device_active(uuid) to authenticated;

create table if not exists public.pv_group_call_rooms (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'تماس گروهی' check (char_length(title) between 1 and 100),
  status text not null default 'waiting' check (status in ('waiting','active','ended')),
  provider text not null default 'unconfigured' check (provider in ('unconfigured','livekit','daily','custom')),
  provider_room_id text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '2 hours'),
  ended_at timestamptz
);
create table if not exists public.pv_group_call_participants (
  room_id uuid not null references public.pv_group_call_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  invited_by uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz,
  left_at timestamptz,
  primary key(room_id,user_id)
);
alter table public.pv_group_call_rooms enable row level security;
alter table public.pv_group_call_participants enable row level security;
revoke all on public.pv_group_call_rooms, public.pv_group_call_participants from anon;
grant select, insert, update on public.pv_group_call_rooms to authenticated;
grant select, insert, update on public.pv_group_call_participants to authenticated;
drop policy if exists pv_group_rooms_participant_read on public.pv_group_call_rooms;
create policy pv_group_rooms_participant_read on public.pv_group_call_rooms
for select to authenticated
using (host_id = (select auth.uid()) or exists(
 select 1 from public.pv_group_call_participants p
 where p.room_id = id and p.user_id = (select auth.uid())
));
drop policy if exists pv_group_rooms_host_insert on public.pv_group_call_rooms;
create policy pv_group_rooms_host_insert on public.pv_group_call_rooms
for insert to authenticated with check (host_id = (select auth.uid()) and provider = 'unconfigured');
drop policy if exists pv_group_rooms_host_update on public.pv_group_call_rooms;
create policy pv_group_rooms_host_update on public.pv_group_call_rooms
for update to authenticated using (host_id = (select auth.uid())) with check (host_id = (select auth.uid()));
drop policy if exists pv_group_participants_read_self_or_host on public.pv_group_call_participants;
create policy pv_group_participants_read_self_or_host on public.pv_group_call_participants
for select to authenticated
using (user_id = (select auth.uid()) or invited_by = (select auth.uid()));
drop policy if exists pv_group_participants_inviter_insert on public.pv_group_call_participants;
create policy pv_group_participants_inviter_insert on public.pv_group_call_participants
for insert to authenticated
with check (invited_by = (select auth.uid()) and exists(
 select 1 from public.pv_group_call_rooms r where r.id = room_id and r.host_id = (select auth.uid()) and r.status <> 'ended'
));
drop policy if exists pv_group_participants_host_update on public.pv_group_call_participants;
create policy pv_group_participants_host_update on public.pv_group_call_participants
for update to authenticated
using (invited_by = (select auth.uid()) or user_id = (select auth.uid()))
with check (invited_by = (select auth.uid()) or user_id = (select auth.uid()));

commit;
