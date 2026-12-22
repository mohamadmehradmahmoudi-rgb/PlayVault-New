-- V30 phase 4: add an explicit authenticated-user guard at the public DM RPC boundary.
-- The private core retains the authoritative checks for message limits, blocks, sanctions,
-- recipient existence, rate limits, and conversation membership.
CREATE OR REPLACE FUNCTION public.pv2647_send_dm(p_receiver_id uuid, p_message text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  v_message_id uuid;
BEGIN
  IF NOT private.pv_emergency_access_allowed() THEN
    RAISE EXCEPTION 'safe_mode_active' USING ERRCODE = '42501';
  END IF;

  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '28000';
  END IF;

  IF p_receiver_id IS NULL OR p_receiver_id = auth.uid() THEN
    RAISE EXCEPTION 'Invalid recipient' USING ERRCODE = '22023';
  END IF;

  SELECT c.message_id INTO v_message_id
  FROM private.pv2647_send_dm_core(p_receiver_id, p_message) c;

  RETURN v_message_id IS NOT NULL;
END;
$function$;

REVOKE ALL ON FUNCTION public.pv2647_send_dm(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pv2647_send_dm(uuid, text) TO authenticated, service_role;
