CREATE OR REPLACE FUNCTION private.pv2647_send_dm_core(
  p_receiver_id uuid,
  p_message text
)
RETURNS TABLE(message_id uuid, conversation_id uuid)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
DECLARE
  v_sender_id uuid := auth.uid();
  v_message text := btrim(coalesce(p_message,''));
  v_conversation_id uuid;
  v_message_id uuid;
  v_pair_key text;
  v_latest_sanction record;
  v_recent_count integer;
BEGIN
  IF NOT private.pv_emergency_access_allowed() THEN
    RAISE EXCEPTION 'safe_mode_active' USING ERRCODE='42501';
  END IF;
  IF v_sender_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE='28000';
  END IF;
  IF p_receiver_id IS NULL OR p_receiver_id=v_sender_id THEN
    RAISE EXCEPTION 'Invalid recipient' USING ERRCODE='22023';
  END IF;
  IF char_length(v_message)<1 OR char_length(v_message)>2000 THEN
    RAISE EXCEPTION 'Message must contain 1 to 2000 characters' USING ERRCODE='22023';
  END IF;
  IF NOT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=p_receiver_id) THEN
    RAISE EXCEPTION 'Recipient not found' USING ERRCODE='22023';
  END IF;
  IF EXISTS(
    SELECT 1 FROM public.pv22_user_blocks b
    WHERE (b.blocker_id=v_sender_id AND b.blocked_id=p_receiver_id)
       OR (b.blocker_id=p_receiver_id AND b.blocked_id=v_sender_id)
  ) OR EXISTS(
    SELECT 1 FROM public.pv22_blocks b
    WHERE (b.blocker_id=v_sender_id AND b.blocked_id=p_receiver_id)
       OR (b.blocker_id=p_receiver_id AND b.blocked_id=v_sender_id)
  ) THEN
    RAISE EXCEPTION 'Messaging is unavailable for this user pair' USING ERRCODE='42501';
  END IF;
  SELECT s.action,s.expires_at INTO v_latest_sanction
  FROM public.pv22_user_sanctions s
  WHERE s.user_id=v_sender_id AND s.action IN ('ban','unban','deactivate','reactivate')
  ORDER BY s.created_at DESC,s.id DESC LIMIT 1;
  IF FOUND AND v_latest_sanction.action IN ('ban','deactivate')
     AND (v_latest_sanction.expires_at IS NULL OR v_latest_sanction.expires_at>now()) THEN
    RAISE EXCEPTION 'Account is restricted from sending messages' USING ERRCODE='42501';
  END IF;
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('pv2647_sender:'||v_sender_id::text,0)
  );
  SELECT count(*)::integer INTO v_recent_count
  FROM public.pv22_dm_messages m
  WHERE m.sender_id=v_sender_id AND m.created_at>now()-interval '1 minute';
  IF v_recent_count>=20 THEN
    RAISE EXCEPTION 'Message rate limit exceeded' USING ERRCODE='54000';
  END IF;
  v_pair_key:=least(v_sender_id::text,p_receiver_id::text)||':'||greatest(v_sender_id::text,p_receiver_id::text);
  PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_pair_key,0));
  SELECT c.id INTO v_conversation_id
  FROM public.pv22_conversations c
  WHERE EXISTS(SELECT 1 FROM public.pv22_participants p WHERE p.conversation_id=c.id AND p.user_id=v_sender_id)
    AND EXISTS(SELECT 1 FROM public.pv22_participants p WHERE p.conversation_id=c.id AND p.user_id=p_receiver_id)
    AND (SELECT count(*) FROM public.pv22_participants p WHERE p.conversation_id=c.id)=2
  ORDER BY c.created_at ASC,c.id ASC LIMIT 1 FOR UPDATE;
  IF v_conversation_id IS NULL THEN
    INSERT INTO public.pv22_conversations DEFAULT VALUES RETURNING id INTO v_conversation_id;
    INSERT INTO public.pv22_participants(conversation_id,user_id)
    VALUES(v_conversation_id,v_sender_id),(v_conversation_id,p_receiver_id);
  END IF;
  INSERT INTO public.pv22_dm_messages(conversation_id,sender_id,receiver_id,content,body)
  VALUES(v_conversation_id,v_sender_id,p_receiver_id,v_message,v_message)
  RETURNING id INTO v_message_id;
  RETURN QUERY SELECT v_message_id,v_conversation_id;
END;
$function$;

REVOKE ALL ON FUNCTION private.pv2647_send_dm_core(uuid,text) FROM PUBLIC,anon,authenticated;

CREATE OR REPLACE FUNCTION public.pv2647_send_dm(p_receiver_id uuid,p_message text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE v_message_id uuid;
BEGIN
  SELECT c.message_id INTO v_message_id
  FROM private.pv2647_send_dm_core(p_receiver_id,p_message) c;
  RETURN v_message_id IS NOT NULL;
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv2647_send_dm_v2(
  p_receiver_id uuid,
  p_message text,
  p_attachments jsonb DEFAULT '[]'::jsonb,
  p_reply_to_message_id uuid DEFAULT NULL::uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog','public','storage','private'
AS $function$
DECLARE
  v_sender uuid:=auth.uid();
  v_item jsonb;
  v_path text;
  v_count integer:=0;
  v_ok boolean;
  v_new_id uuid;
  v_conversation_id uuid;
  v_reply_conversation_id uuid;
BEGIN
  IF v_sender IS NULL THEN RAISE EXCEPTION 'authentication_required' USING ERRCODE='28000'; END IF;
  IF NOT private.pv_emergency_access_allowed() THEN RAISE EXCEPTION 'safe_mode_active' USING ERRCODE='42501'; END IF;
  IF p_attachments IS NULL OR jsonb_typeof(p_attachments)<>'array' THEN RAISE EXCEPTION 'invalid_attachments' USING ERRCODE='22023'; END IF;
  IF jsonb_array_length(p_attachments)>5 THEN RAISE EXCEPTION 'maximum_5_attachments' USING ERRCODE='22023'; END IF;
  FOR v_item IN SELECT value FROM jsonb_array_elements(p_attachments) LOOP
    v_path:=v_item->>'path';
    IF v_path IS NULL OR split_part(v_path,'/',1)<>v_sender::text
       OR split_part(v_path,'/',2)<>p_receiver_id::text OR length(v_path)>500
       OR coalesce((v_item->>'size')::bigint,0)>10485760
       OR coalesce(v_item->>'mime','') NOT IN (
         'image/jpeg','image/png','image/webp','image/gif','application/pdf',
         'text/plain','application/zip','application/x-7z-compressed','application/vnd.rar'
       ) THEN RAISE EXCEPTION 'invalid_attachment_metadata' USING ERRCODE='22023'; END IF;
    SELECT EXISTS(SELECT 1 FROM storage.objects o WHERE o.bucket_id='pv-dm-attachments' AND o.name=v_path) INTO v_ok;
    IF NOT v_ok THEN RAISE EXCEPTION 'attachment_upload_not_found' USING ERRCODE='22023'; END IF;
    v_count:=v_count+1;
  END LOOP;
  IF p_reply_to_message_id IS NOT NULL THEN
    SELECT m.conversation_id INTO v_reply_conversation_id
    FROM public.pv22_dm_messages m
    WHERE m.id=p_reply_to_message_id
      AND ((m.sender_id=v_sender AND m.receiver_id=p_receiver_id)
        OR (m.sender_id=p_receiver_id AND m.receiver_id=v_sender));
    IF NOT FOUND THEN RAISE EXCEPTION 'reply_target_not_in_conversation' USING ERRCODE='42501'; END IF;
  END IF;
  SELECT c.message_id,c.conversation_id INTO v_new_id,v_conversation_id
  FROM private.pv2647_send_dm_core(
    p_receiver_id,
    coalesce(nullif(btrim(p_message),''),CASE WHEN v_count>0 THEN '📎 پیوست' ELSE '' END)
  ) c;
  IF v_new_id IS NULL THEN RAISE EXCEPTION 'message_insert_failed'; END IF;
  IF p_reply_to_message_id IS NOT NULL AND v_reply_conversation_id IS DISTINCT FROM v_conversation_id THEN
    RAISE EXCEPTION 'reply_target_not_in_active_conversation' USING ERRCODE='42501';
  END IF;
  UPDATE public.pv22_dm_messages
  SET attachments=CASE WHEN v_count>0 THEN p_attachments ELSE attachments END,
      reply_to_message_id=p_reply_to_message_id
  WHERE id=v_new_id;
  RETURN true;
END;
$function$;
