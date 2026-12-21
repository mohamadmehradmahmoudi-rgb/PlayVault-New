CREATE OR REPLACE FUNCTION public.pv22_mark_dm_read(p_sender_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE changed_count integer;
BEGIN
  IF auth.uid() IS NULL OR p_sender_id IS NULL OR p_sender_id = auth.uid() THEN
    RAISE EXCEPTION 'not_allowed';
  END IF;
  UPDATE public.pv22_dm_messages
     SET read_at = now()
   WHERE receiver_id = auth.uid()
     AND sender_id = p_sender_id
     AND read_at IS NULL;
  GET DIAGNOSTICS changed_count = ROW_COUNT;
  RETURN changed_count;
END;
$$;
REVOKE ALL ON FUNCTION public.pv22_mark_dm_read(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pv22_mark_dm_read(uuid) TO authenticated;
