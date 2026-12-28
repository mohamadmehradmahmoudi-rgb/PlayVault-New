
-- Keep the exact message id returned by the atomic DM core.
-- Avoid selecting the latest sender/receiver row, which can race with concurrent sends.
create or replace function public.pv2647_send_dm_v2(
  p_receiver_id uuid,
  p_message text,
  p_attachments jsonb default '[]'::jsonb,
  p_reply_to_message_id uuid default null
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
  if v_sender is null then
    raise exception 'authentication_required' using errcode='28000';
  end if;
  if not private.pv_emergency_access_allowed() then
    raise exception 'safe_mode_active' using errcode='42501';
  end if;
  if p_attachments is null or jsonb_typeof(p_attachments)<>'array' then
    raise exception 'invalid_attachments' using errcode='22023';
  end if;
  if jsonb_array_length(p_attachments)>5 then
    raise exception 'maximum_5_attachments' using errcode='22023';
  end if;

  for v_item in select value from jsonb_array_elements(p_attachments) loop
    v_path:=v_item->>'path';
    if v_path is null
       or split_part(v_path,'/',1)<>v_sender::text
       or split_part(v_path,'/',2)<>p_receiver_id::text
       or length(v_path)>500
       or coalesce((v_item->>'size')::bigint,0)>10485760
       or coalesce(v_item->>'mime','') not in (
         'image/jpeg','image/png','image/webp','image/gif','application/pdf',
         'text/plain','application/zip','application/x-7z-compressed','application/vnd.rar'
       ) then
      raise exception 'invalid_attachment_metadata' using errcode='22023';
    end if;

    select exists(
      select 1 from storage.objects o
      where o.bucket_id='pv-dm-attachments' and o.name=v_path
    ) into v_ok;
    if not v_ok then
      raise exception 'attachment_upload_not_found' using errcode='22023';
    end if;
    v_count:=v_count+1;
  end loop;

  if p_reply_to_message_id is not null then
    select m.conversation_id into v_reply_conversation_id
    from public.pv22_dm_messages m
    where m.id=p_reply_to_message_id
      and (
        (m.sender_id=v_sender and m.receiver_id=p_receiver_id)
        or (m.sender_id=p_receiver_id and m.receiver_id=v_sender)
      );
    if not found then
      raise exception 'reply_target_not_in_conversation' using errcode='42501';
    end if;
  end if;

  select c.message_id,c.conversation_id
    into v_new_id,v_conversation_id
  from private.pv2647_send_dm_core(
    p_receiver_id,
    coalesce(nullif(btrim(p_message),''),case when v_count>0 then '📎 پیوست' else '' end)
  ) c;

  if v_new_id is null then
    raise exception 'message_insert_failed';
  end if;

  if p_reply_to_message_id is not null
     and v_reply_conversation_id is distinct from v_conversation_id then
    raise exception 'reply_target_not_in_active_conversation' using errcode='42501';
  end if;

  update public.pv22_dm_messages
  set attachments=case when v_count>0 then p_attachments else attachments end,
      reply_to_message_id=p_reply_to_message_id
  where id=v_new_id
    and sender_id=v_sender
    and receiver_id=p_receiver_id;

  if not found then
    raise exception 'message_update_failed';
  end if;

  return true;
end;
$function$;

-- Keep the legacy RPC safe by routing it through the same atomic implementation.
create or replace function public.pv2647_send_dm_with_attachments(
  p_receiver_id uuid,
  p_message text,
  p_attachments jsonb
)
returns boolean
language plpgsql
security definer
set search_path to 'pg_catalog','public','storage','private'
as $function$
begin
  return public.pv2647_send_dm_v2(p_receiver_id,p_message,p_attachments,null);
end;
$function$;

comment on function public.pv2647_send_dm_v2(uuid,text,jsonb,uuid)
is 'Atomic DM send with validated attachments and replies; updates the exact message id returned by the private core.';
comment on function public.pv2647_send_dm_with_attachments(uuid,text,jsonb)
is 'Legacy compatibility wrapper delegating to the atomic DM v2 RPC.';
