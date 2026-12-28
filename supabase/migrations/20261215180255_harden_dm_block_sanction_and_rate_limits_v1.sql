
CREATE INDEX IF NOT EXISTS pv22_dm_sender_created_at_idx
  ON public.pv22_dm_messages (sender_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.pv2647_send_dm(p_receiver_id uuid, p_message text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'auth', 'pg_temp'
AS $function$
DECLARE
  v_sender_id uuid := auth.uid();
  v_message text := btrim(coalesce(p_message, ''));
  v_conversation_id uuid;
  v_pair_key text;
  v_latest_sanction record;
  v_recent_count integer;
BEGIN
  IF v_sender_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '28000';
  END IF;

  IF p_receiver_id IS NULL OR p_receiver_id = v_sender_id THEN
    RAISE EXCEPTION 'Invalid recipient' USING ERRCODE = '22023';
  END IF;

  IF char_length(v_message) < 1 OR char_length(v_message) > 2000 THEN
    RAISE EXCEPTION 'Message must contain 1 to 2000 characters' USING ERRCODE = '22023';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users AS u WHERE u.id = p_receiver_id) THEN
    RAISE EXCEPTION 'Recipient not found' USING ERRCODE = '22023';
  END IF;

  -- A block in either direction must prevent a new direct message.
  IF EXISTS (
    SELECT 1 FROM public.pv22_user_blocks b
    WHERE (b.blocker_id = v_sender_id AND b.blocked_id = p_receiver_id)
       OR (b.blocker_id = p_receiver_id AND b.blocked_id = v_sender_id)
  ) OR EXISTS (
    SELECT 1 FROM public.pv22_blocks b
    WHERE (b.blocker_id = v_sender_id AND b.blocked_id = p_receiver_id)
       OR (b.blocker_id = p_receiver_id AND b.blocked_id = v_sender_id)
  ) THEN
    RAISE EXCEPTION 'Messaging is unavailable for this user pair'
      USING ERRCODE = '42501';
  END IF;

  -- Respect the latest account sanction. An active ban/deactivation blocks sending.
  SELECT s.action, s.expires_at
    INTO v_latest_sanction
  FROM public.pv22_user_sanctions s
  WHERE s.user_id = v_sender_id
    AND s.action IN ('ban', 'unban', 'deactivate', 'reactivate')
  ORDER BY s.created_at DESC, s.id DESC
  LIMIT 1;

  IF FOUND
     AND v_latest_sanction.action IN ('ban', 'deactivate')
     AND (v_latest_sanction.expires_at IS NULL OR v_latest_sanction.expires_at > now()) THEN
    RAISE EXCEPTION 'Account is restricted from sending messages'
      USING ERRCODE = '42501';
  END IF;

  -- Serialize sends by sender so parallel requests cannot bypass the rate limit.
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended('pv2647_sender:' || v_sender_id::text, 0)
  );

  SELECT count(*)::integer
    INTO v_recent_count
  FROM public.pv22_dm_messages m
  WHERE m.sender_id = v_sender_id
    AND m.created_at > now() - interval '1 minute';

  IF v_recent_count >= 20 THEN
    RAISE EXCEPTION 'Message rate limit exceeded'
      USING ERRCODE = '54000';
  END IF;

  v_pair_key := least(v_sender_id::text, p_receiver_id::text)
                || ':' || greatest(v_sender_id::text, p_receiver_id::text);

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_pair_key, 0)
  );

  SELECT c.id
    INTO v_conversation_id
  FROM public.pv22_conversations AS c
  WHERE EXISTS (
      SELECT 1 FROM public.pv22_participants AS p
      WHERE p.conversation_id = c.id AND p.user_id = v_sender_id
    )
    AND EXISTS (
      SELECT 1 FROM public.pv22_participants AS p
      WHERE p.conversation_id = c.id AND p.user_id = p_receiver_id
    )
    AND (
      SELECT count(*) FROM public.pv22_participants AS p
      WHERE p.conversation_id = c.id
    ) = 2
  ORDER BY c.created_at ASC, c.id ASC
  LIMIT 1
  FOR UPDATE;

  IF v_conversation_id IS NULL THEN
    INSERT INTO public.pv22_conversations DEFAULT VALUES
    RETURNING id INTO v_conversation_id;

    INSERT INTO public.pv22_participants (conversation_id, user_id)
    VALUES (v_conversation_id, v_sender_id),
           (v_conversation_id, p_receiver_id);
  END IF;

  INSERT INTO public.pv22_dm_messages
    (conversation_id, sender_id, receiver_id, content, body)
  VALUES
    (v_conversation_id, v_sender_id, p_receiver_id, v_message, v_message);

  RETURN true;
END;
$function$;

CREATE OR REPLACE FUNCTION public.pv22_track_view(p_page text, p_visitor_hash text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'pg_temp'
AS $function$
DECLARE
  v_page text := btrim(coalesce(p_page, ''));
  v_hash text := btrim(coalesce(p_visitor_hash, ''));
BEGIN
  -- Accept only route-like identifiers and UUID visitor IDs; reject arbitrary payloads.
  IF v_page !~ '^[A-Za-z0-9_-]{1,64}$' THEN
    RAISE EXCEPTION 'Invalid analytics page' USING ERRCODE = '22023';
  END IF;

  IF v_hash !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' THEN
    RAISE EXCEPTION 'Invalid analytics visitor id' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.pv22_page_views(page, visitor_hash, visited_at, visited_on)
  VALUES (v_page, v_hash, now(), (now() AT TIME ZONE 'utc')::date)
  ON CONFLICT (visitor_hash, page, visited_on) DO NOTHING;
END;
$function$;
