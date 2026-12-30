-- Silent private messages: persist the sender's preference and suppress only the
-- recipient's in-app notification. The message remains visible in the conversation.
alter table public.pv22_dm_messages
  add column if not exists is_silent boolean not null default false;

create or replace function private.pv22_notify_dm_receiver()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_sender_name text;
  v_preview text;
  v_key text;
begin
  if new.receiver_id is null or new.sender_id is null then
    return new;
  end if;
  -- Preserve the existing per-chat mute preference while adding silent delivery.
  if exists (
    select 1 from public.pv22_dm_user_preferences pref
    where pref.user_id = new.receiver_id
      and pref.peer_id = new.sender_id
      and pref.is_muted
  ) then
    return new;
  end if;
  if coalesce(new.is_silent,false)
     or coalesce(current_setting('pv.dm.silent',true),'false')='true' then
    return new;
  end if;
  v_key := 'dm:' || new.sender_id::text || ':' || new.id::text;
  if exists (
    select 1 from public.pv21_notifications n
    where n.user_id = new.receiver_id and n.idempotency_key = v_key
  ) then return new; end if;
  select coalesce(nullif(p.display_name, ''), 'بازیکن') into v_sender_name
  from public.pv21_profiles p where p.user_id = new.sender_id limit 1;
  v_preview := left(coalesce(nullif(new.body, ''), nullif(new.content, ''), 'پیام جدید'), 140);
  insert into public.pv21_notifications(user_id, title, body, idempotency_key)
  values (new.receiver_id, 'پیام خصوصی جدید', coalesce(v_sender_name, 'بازیکن') || ': ' || v_preview, v_key)
  on conflict (idempotency_key) do nothing;
  return new;
end;
$$;
revoke all on function private.pv22_notify_dm_receiver() from public, anon, authenticated;

-- Dedicated five-argument overload avoids ambiguous defaults with the established
-- four-argument RPC. Existing clients continue to use the original function.
create or replace function public.pv2647_send_dm_v2(
  p_receiver_id uuid,
  p_message text,
  p_attachments jsonb,
  p_reply_to_message_id uuid,
  p_silent boolean
)
returns boolean
language plpgsql
security definer
set search_path to 'pg_catalog','public','storage','private'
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
begin
  if v_sender is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if p_attachments is null or jsonb_typeof(p_attachments)<>'array' then raise exception 'invalid_attachments' using errcode='22023'; end if;
  if jsonb_array_length(p_attachments)>5 then raise exception 'maximum_5_attachments' using errcode='22023'; end if;

  for v_item in select value from jsonb_array_elements(p_attachments) loop
    v_path:=v_item->>'path';
    if v_path is null
       or split_part(v_path,'/',1)<>v_sender::text
       or split_part(v_path,'/',2)<>p_receiver_id::text
       or length(v_path)>500
       or coalesce((v_item->>'size')::bigint,0)>26214400
       or coalesce(v_item->>'mime','') not in (
         'image/jpeg','image/png','image/webp','image/gif','image/avif','image/heic','image/heif',
         'video/mp4','video/webm','video/quicktime','video/x-matroska','video/3gpp',
         'audio/webm','audio/mpeg','audio/mp4','audio/ogg','audio/wav','audio/aac','audio/x-m4a',
         'application/pdf','application/msword',
         'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
         'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
         'application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation',
         'text/plain','application/zip','application/x-zip-compressed','application/x-7z-compressed',
         'application/vnd.rar','application/x-rar-compressed'
       ) then raise exception 'invalid_attachment_metadata' using errcode='22023';
    end if;
    select exists(select 1 from storage.objects o where o.bucket_id='pv-dm-attachments' and o.name=v_path) into v_ok;
    if not v_ok then raise exception 'attachment_upload_not_found' using errcode='22023'; end if;
    v_count:=v_count+1;
  end loop;

  if p_reply_to_message_id is not null then
    select m.conversation_id into v_reply_conversation_id
    from public.pv22_dm_messages m
    where m.id=p_reply_to_message_id
      and ((m.sender_id=v_sender and m.receiver_id=p_receiver_id)
        or (m.sender_id=p_receiver_id and m.receiver_id=v_sender));
    if not found then raise exception 'reply_target_not_in_conversation' using errcode='42501'; end if;
  end if;

  perform set_config('pv.dm.silent',case when coalesce(p_silent,false) then 'true' else 'false' end,true);
  select c.message_id,c.conversation_id into v_new_id,v_conversation_id
  from private.pv2647_send_dm_core(
    p_receiver_id,
    coalesce(nullif(btrim(p_message),''),case when v_count>0 then '📎 پیوست' else '' end)
  ) c;
  if v_new_id is null then raise exception 'message_insert_failed'; end if;
  if p_reply_to_message_id is not null and v_reply_conversation_id is distinct from v_conversation_id then
    raise exception 'reply_target_not_in_active_conversation' using errcode='42501';
  end if;

  update public.pv22_dm_messages
  set attachments=case when v_count>0 then p_attachments else attachments end,
      reply_to_message_id=p_reply_to_message_id,
      is_silent=coalesce(p_silent,false)
  where id=v_new_id and sender_id=v_sender and receiver_id=p_receiver_id;
  if not found then raise exception 'message_update_failed'; end if;
  return true;
end;
$function$;
revoke all on function public.pv2647_send_dm_v2(uuid,text,jsonb,uuid,boolean) from public,anon;
grant execute on function public.pv2647_send_dm_v2(uuid,text,jsonb,uuid,boolean) to authenticated;
