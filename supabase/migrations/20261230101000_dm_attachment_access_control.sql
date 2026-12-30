-- Server-side attachment access control for private messages.
-- A sender can revoke or restore access to all attachments on their own message.
-- Existing signed URLs may remain valid only until their short 60-second expiry.

alter table public.pv22_dm_messages
  add column if not exists attachments_accessible boolean not null default true;

create or replace function public.pv2647_set_dm_attachment_access(
  p_message_id uuid,
  p_accessible boolean
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'authentication_required' using errcode = '28000';
  end if;
  if p_message_id is null or p_accessible is null then
    raise exception 'invalid_request' using errcode = '22023';
  end if;
  if not private.pv_emergency_access_allowed() then
    raise exception 'safe_mode_enabled' using errcode = '55000';
  end if;

  update public.pv22_dm_messages
     set attachments_accessible = p_accessible
   where id = p_message_id
     and sender_id = v_user_id
     and deleted_for_everyone_at is null
     and coalesce(jsonb_array_length(case when jsonb_typeof(attachments) = 'array' then attachments else '[]'::jsonb end), 0) > 0;

  return found;
end;
$$;

revoke all on function public.pv2647_set_dm_attachment_access(uuid, boolean)
  from public, anon;
grant execute on function public.pv2647_set_dm_attachment_access(uuid, boolean)
  to authenticated;

drop policy if exists pv_dm_attachments_read on storage.objects;
create policy pv_dm_attachments_read
on storage.objects
for select
to authenticated
using (
  bucket_id = 'pv-dm-attachments'
  and (
    (storage.foldername(name))[1] = auth.uid()::text
    or (storage.foldername(name))[2] = auth.uid()::text
  )
  and exists (
    select 1
      from public.pv22_dm_messages m
     where m.attachments @> jsonb_build_array(jsonb_build_object('path', objects.name))
       and m.attachments_accessible = true
       and m.deleted_for_everyone_at is null
       and (
         (m.sender_id = auth.uid() and m.receiver_id = ((storage.foldername(objects.name))[2])::uuid)
         or
         (m.receiver_id = auth.uid() and m.sender_id = ((storage.foldername(objects.name))[1])::uuid)
       )
       and not exists (
         select 1
           from public.pv22_dm_hidden_messages h
          where h.message_id = m.id
            and h.user_id = auth.uid()
       )
  )
  and pv_dm_attachment_is_clean(name)
);
