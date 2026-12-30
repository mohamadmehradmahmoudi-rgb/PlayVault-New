-- PlayVault private messaging capability foundation.
-- Staged only: do not apply to production until a reviewed staging replay succeeds.
begin;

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
 ('pv-stories','pv-stories',false,48000000,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm']),
 ('pv-view-once','pv-view-once',false,26214400,array['image/jpeg','image/png','image/webp','image/gif','video/mp4','video/webm','application/pdf'])
on conflict (id) do update set public=false;

drop policy if exists pv_stories_storage_insert_owner on storage.objects;
create policy pv_stories_storage_insert_owner on storage.objects
for insert to authenticated
with check (bucket_id = 'pv-stories' and (storage.foldername(name))[1] = (select auth.uid())::text);
create or replace function private.pv_story_object_is_readable(p_name text)
returns boolean language sql stable security definer
set search_path = pg_catalog, public, private
as $$
 select exists(
   select 1 from public.pv_stories s
   join private.pv_storage_scan_queue q
     on q.bucket_id='pv-stories' and q.object_name=s.media_path and q.status='clean'
   where s.media_path=p_name and s.deleted_at is null and s.expires_at>now()
     and (s.owner_id=(select auth.uid()) or (select auth.uid())=any(s.audience_user_ids))
 );
$$;
revoke all on function private.pv_story_object_is_readable(text) from public, anon;
grant execute on function private.pv_story_object_is_readable(text) to authenticated;

drop policy if exists pv_stories_storage_select_audience on storage.objects;
create policy pv_stories_storage_select_audience on storage.objects
for select to authenticated
using (bucket_id='pv-stories' and private.pv_story_object_is_readable(name));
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
for update to authenticated using (host_id = (select auth.uid()))
with check (host_id = (select auth.uid()) and provider='unconfigured' and provider_room_id is null);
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


-- Include view-once objects in the existing ClamAV quarantine pipeline. Until the
-- scanner marks an object clean, the delivery endpoint refuses to claim or return it.
create or replace function private.pv_enqueue_storage_scan()
returns trigger language plpgsql security definer
set search_path = pg_catalog, private
as $$
begin
  if new.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments','pv-view-once','pv-stories') then
    insert into private.pv_storage_scan_queue
      (storage_object_id,bucket_id,object_name,status,sha256,scanner,scan_detail,attempts,scanned_at,updated_at)
    values (new.id,new.bucket_id,new.name,'pending',null,null,null,0,null,now())
    on conflict (bucket_id,object_name) do update
      set storage_object_id=excluded.storage_object_id,status='pending',sha256=null,
          scanner=null,scan_detail=null,attempts=0,scanned_at=null,updated_at=now();
  end if;
  return new;
end;
$$;
revoke all on function private.pv_enqueue_storage_scan() from public, anon, authenticated;

create or replace function public.pv_storage_scan_list_pending()
returns table(id uuid,bucket_id text,object_name text,attempts integer)
language sql stable security definer
set search_path = pg_catalog, private
as $$
 select q.id,q.bucket_id,q.object_name,q.attempts
 from private.pv_storage_scan_queue q
 where q.status in ('pending','error') and q.attempts<5
   and q.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments','pv-view-once','pv-stories')
 order by q.created_at asc limit 50;
$$;
create or replace function public.pv_storage_scan_record_result(
 p_id uuid,p_status text,p_sha256 text,p_detail text,p_attempts integer
) returns jsonb
language plpgsql security definer
set search_path = pg_catalog, private
as $$
declare v_row private.pv_storage_scan_queue%rowtype;
begin
 if p_status not in ('clean','quarantined','error')
    or p_attempts not between 1 and 5
    or (p_status<>'error' and coalesce(p_sha256,'') !~ '^[a-f0-9]{64}$')
    or length(coalesce(p_detail,''))>500 then
   raise exception 'invalid_scan_result';
 end if;
 update private.pv_storage_scan_queue q
 set status=p_status,sha256=nullif(p_sha256,''),scanner='ClamAV',
     scan_detail=nullif(p_detail,''),attempts=p_attempts,scanned_at=now(),updated_at=now()
 where q.id=p_id and q.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments','pv-view-once','pv-stories')
 returning q.* into v_row;
 if not found then return null; end if;
 return jsonb_build_object('id',v_row.id,'bucket_id',v_row.bucket_id,
   'object_name',v_row.object_name,'status',v_row.status,'scanned_at',v_row.scanned_at);
end;
$$;
create or replace function public.pv_view_once_is_clean(p_storage_path text)
returns boolean language plpgsql security definer
set search_path = pg_catalog, private
as $$
begin
 if current_setting('request.jwt.claim.role',true) <> 'service_role' then
   raise exception 'service role required' using errcode='42501';
 end if;
 return exists(
   select 1 from private.pv_storage_scan_queue q
   where q.bucket_id='pv-view-once' and q.object_name=p_storage_path and q.status='clean'
 );
end;
$$;
revoke all on function public.pv_view_once_is_clean(text) from public, anon, authenticated;
grant execute on function public.pv_view_once_is_clean(text) to service_role;

-- Extend the existing DM sender RPC only for a separately registered one-time
-- attachment. Normal attachments retain the existing pv-dm-attachments path.
create or replace function public.pv2647_send_dm_v2(
 p_receiver_id uuid,p_message text,p_attachments jsonb default '[]'::jsonb,p_reply_to_message_id uuid default null
) returns boolean language plpgsql security definer
set search_path = pg_catalog, public, storage, private
as $function$
declare
 v_sender uuid := auth.uid();
 v_item jsonb;
 v_path text;
 v_count integer := 0;
 v_ok boolean;
 v_new_id uuid;
 v_conversation_id uuid;
 v_reply_conversation_id uuid;
 v_bucket text;
 v_view_once_id uuid;
begin
 if v_sender is null then raise exception 'authentication_required' using errcode='28000'; end if;
 if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
 if p_attachments is null or jsonb_typeof(p_attachments)<>'array' then raise exception 'invalid_attachments' using errcode='22023'; end if;
 if jsonb_array_length(p_attachments)>5 then raise exception 'maximum_5_attachments' using errcode='22023'; end if;
 for v_item in select value from jsonb_array_elements(p_attachments) loop
   v_path:=v_item->>'path';
   v_bucket:=case when v_item->>'kind'='view_once' then 'pv-view-once' else 'pv-dm-attachments' end;
   if v_path is null or split_part(v_path,'/',1)<>v_sender::text
      or split_part(v_path,'/',2)<>p_receiver_id::text or length(v_path)>500
      or coalesce((v_item->>'size')::bigint,0)>26214400
      or coalesce(v_item->>'mime','') not in (
       'image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic','image/heif',
       'video/mp4','video/webm','video/quicktime','video/x-matroska','video/3gpp',
       'audio/webm','audio/mpeg','audio/mp4','audio/ogg','audio/wav','audio/aac','audio/x-m4a',
       'application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
       'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
       'application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation',
       'text/plain','application/zip','application/x-zip-compressed','application/x-7z-compressed','application/vnd.rar','application/x-rar-compressed'
      ) then raise exception 'invalid_attachment_metadata' using errcode='22023'; end if;
   select exists(select 1 from storage.objects o where o.bucket_id=v_bucket and o.name=v_path) into v_ok;
   if not v_ok then raise exception 'attachment_upload_not_found' using errcode='22023'; end if;
   if v_bucket='pv-view-once' then
     begin v_view_once_id:=(v_item->>'view_once_id')::uuid;
     exception when others then raise exception 'view_once_registration_required' using errcode='22023'; end;
     if not exists(select 1 from public.pv_view_once_media m
       where m.id=v_view_once_id and m.sender_id=v_sender and m.recipient_id=p_receiver_id
         and m.storage_path=v_path and m.claimed_at is null) then
       raise exception 'view_once_registration_mismatch' using errcode='42501';
     end if;
   end if;
   v_count:=v_count+1;
 end loop;
 if p_reply_to_message_id is not null then
   select m.conversation_id into v_reply_conversation_id from public.pv22_dm_messages m
   where m.id=p_reply_to_message_id and (
     (m.sender_id=v_sender and m.receiver_id=p_receiver_id) or
     (m.sender_id=p_receiver_id and m.receiver_id=v_sender));
   if not found then raise exception 'reply_target_not_in_conversation' using errcode='42501'; end if;
 end if;
 select c.message_id,c.conversation_id into v_new_id,v_conversation_id
 from private.pv2647_send_dm_core(p_receiver_id,
   coalesce(nullif(btrim(p_message),''),case when v_count>0 then '📎 پیوست' else '' end)) c;
 if v_new_id is null then raise exception 'message_insert_failed'; end if;
 if p_reply_to_message_id is not null and v_reply_conversation_id is distinct from v_conversation_id then
   raise exception 'reply_target_not_in_active_conversation' using errcode='42501';
 end if;
 update public.pv22_dm_messages
 set attachments=case when v_count>0 then p_attachments else attachments end,
     reply_to_message_id=p_reply_to_message_id
 where id=v_new_id and sender_id=v_sender and receiver_id=p_receiver_id;
 if not found then raise exception 'message_update_failed'; end if;
 return true;
end;
$function$;

-- Keep the existing RPC's restricted execute grants; reassert the intended client grant.
revoke all on function public.pv2647_send_dm_v2(uuid,text,jsonb,uuid) from public, anon;
grant execute on function public.pv2647_send_dm_v2(uuid,text,jsonb,uuid) to authenticated;


-- Hourly cleanup uses the existing Vault-held webhook secret. No secret value is
-- copied into the migration, repository, or frontend. The endpoint removes expired
-- objects through the Storage API rather than deleting storage.objects directly.
do $schedule$
declare v_job bigint;
begin
  if exists(select 1 from vault.secrets where name='playvault_security_alert_webhook_secret') then
    for v_job in select jobid from cron.job where jobname='pv-expired-story-cleanup' loop
      perform cron.unschedule(v_job);
    end loop;
    perform cron.schedule(
      'pv-expired-story-cleanup',
      '15 * * * *',
      $command$
        select net.http_post(
          url := 'https://cjtfzplxfbyqhqtwwjlv.supabase.co/functions/v1/pv-story-cleanup',
          headers := jsonb_build_object(
            'content-type','application/json',
            'x-playvault-release-secret',
            (select decrypted_secret from vault.decrypted_secrets where name='playvault_security_alert_webhook_secret' limit 1)
          ),
          body := '{}'::jsonb,
          timeout_milliseconds := 10000
        );
      $command$
    );
  end if;
end;
$schedule$;

commit;

)
    or length(coalesce(p_detail,''))>500 then
   raise exception 'invalid_scan_result';
 end if;
 update private.pv_storage_scan_queue q
 set status=p_status,sha256=nullif(p_sha256,''),scanner='ClamAV',
     scan_detail=nullif(p_detail,''),attempts=p_attempts,scanned_at=now(),updated_at=now()
 where q.id=p_id and q.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments','pv-view-once','pv-stories')
 returning q.* into v_row;
 if not found then return null; end if;
 return jsonb_build_object('id',v_row.id,'bucket_id',v_row.bucket_id,
   'object_name',v_row.object_name,'status',v_row.status,'scanned_at',v_row.scanned_at);
end;
$$;
create or replace function public.pv_view_once_is_clean(p_storage_path text)
returns boolean language plpgsql security definer
set search_path = pg_catalog, private
as $$
begin
 if current_setting('request.jwt.claim.role',true) <> 'service_role' then
   raise exception 'service role required' using errcode='42501';
 end if;
 return exists(
   select 1 from private.pv_storage_scan_queue q
   where q.bucket_id='pv-view-once' and q.object_name=p_storage_path and q.status='clean'
 );
end;
$$;
revoke all on function public.pv_view_once_is_clean(text) from public, anon, authenticated;
grant execute on function public.pv_view_once_is_clean(text) to service_role;

-- Extend the existing DM sender RPC only for a separately registered one-time
-- attachment. Normal attachments retain the existing pv-dm-attachments path.
create or replace function public.pv2647_send_dm_v2(
 p_receiver_id uuid,p_message text,p_attachments jsonb default '[]'::jsonb,p_reply_to_message_id uuid default null
) returns boolean language plpgsql security definer
set search_path = pg_catalog, public, storage, private
as $function$
declare
 v_sender uuid := auth.uid();
 v_item jsonb;
 v_path text;
 v_count integer := 0;
 v_ok boolean;
 v_new_id uuid;
 v_conversation_id uuid;
 v_reply_conversation_id uuid;
 v_bucket text;
 v_view_once_id uuid;
begin
 if v_sender is null then raise exception 'authentication_required' using errcode='28000'; end if;
 if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
 if p_attachments is null or jsonb_typeof(p_attachments)<>'array' then raise exception 'invalid_attachments' using errcode='22023'; end if;
 if jsonb_array_length(p_attachments)>5 then raise exception 'maximum_5_attachments' using errcode='22023'; end if;
 for v_item in select value from jsonb_array_elements(p_attachments) loop
   v_path:=v_item->>'path';
   v_bucket:=case when v_item->>'kind'='view_once' then 'pv-view-once' else 'pv-dm-attachments' end;
   if v_path is null or split_part(v_path,'/',1)<>v_sender::text
      or split_part(v_path,'/',2)<>p_receiver_id::text or length(v_path)>500
      or coalesce((v_item->>'size')::bigint,0)>26214400
      or coalesce(v_item->>'mime','') not in (
       'image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic','image/heif',
       'video/mp4','video/webm','video/quicktime','video/x-matroska','video/3gpp',
       'audio/webm','audio/mpeg','audio/mp4','audio/ogg','audio/wav','audio/aac','audio/x-m4a',
       'application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
       'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
       'application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation',
       'text/plain','application/zip','application/x-zip-compressed','application/x-7z-compressed','application/vnd.rar','application/x-rar-compressed'
      ) then raise exception 'invalid_attachment_metadata' using errcode='22023'; end if;
   select exists(select 1 from storage.objects o where o.bucket_id=v_bucket and o.name=v_path) into v_ok;
   if not v_ok then raise exception 'attachment_upload_not_found' using errcode='22023'; end if;
   if v_bucket='pv-view-once' then
     begin v_view_once_id:=(v_item->>'view_once_id')::uuid;
     exception when others then raise exception 'view_once_registration_required' using errcode='22023'; end;
     if not exists(select 1 from public.pv_view_once_media m
       where m.id=v_view_once_id and m.sender_id=v_sender and m.recipient_id=p_receiver_id
         and m.storage_path=v_path and m.claimed_at is null) then
       raise exception 'view_once_registration_mismatch' using errcode='42501';
     end if;
   end if;
   v_count:=v_count+1;
 end loop;
 if p_reply_to_message_id is not null then
   select m.conversation_id into v_reply_conversation_id from public.pv22_dm_messages m
   where m.id=p_reply_to_message_id and (
     (m.sender_id=v_sender and m.receiver_id=p_receiver_id) or
     (m.sender_id=p_receiver_id and m.receiver_id=v_sender));
   if not found then raise exception 'reply_target_not_in_conversation' using errcode='42501'; end if;
 end if;
 select c.message_id,c.conversation_id into v_new_id,v_conversation_id
 from private.pv2647_send_dm_core(p_receiver_id,
   coalesce(nullif(btrim(p_message),''),case when v_count>0 then '📎 پیوست' else '' end)) c;
 if v_new_id is null then raise exception 'message_insert_failed'; end if;
 if p_reply_to_message_id is not null and v_reply_conversation_id is distinct from v_conversation_id then
   raise exception 'reply_target_not_in_active_conversation' using errcode='42501';
 end if;
 update public.pv22_dm_messages
 set attachments=case when v_count>0 then p_attachments else attachments end,
     reply_to_message_id=p_reply_to_message_id
 where id=v_new_id and sender_id=v_sender and receiver_id=p_receiver_id;
 if not found then raise exception 'message_update_failed'; end if;
 return true;
end;
$function$;

-- Keep the existing RPC's restricted execute grants; reassert the intended client grant.
revoke all on function public.pv2647_send_dm_v2(uuid,text,jsonb,uuid) from public, anon;
grant execute on function public.pv2647_send_dm_v2(uuid,text,jsonb,uuid) to authenticated;


-- Hourly cleanup uses the existing Vault-held webhook secret. No secret value is
-- copied into the migration, repository, or frontend. The endpoint removes expired
-- objects through the Storage API rather than deleting storage.objects directly.
do $schedule$
declare v_job bigint;
begin
  if exists(select 1 from vault.secrets where name='playvault_security_alert_webhook_secret') then
    for v_job in select jobid from cron.job where jobname='pv-expired-story-cleanup' loop
      perform cron.unschedule(v_job);
    end loop;
    perform cron.schedule(
      'pv-expired-story-cleanup',
      '15 * * * *',
      $command$
        select net.http_post(
          url := 'https://cjtfzplxfbyqhqtwwjlv.supabase.co/functions/v1/pv-story-cleanup',
          headers := jsonb_build_object(
            'content-type','application/json',
            'x-playvault-release-secret',
            (select decrypted_secret from vault.decrypted_secrets where name='playvault_security_alert_webhook_secret' limit 1)
          ),
          body := '{}'::jsonb,
          timeout_milliseconds := 10000
        );
      $command$
    );
  end if;
end;
$schedule$;

commit;
