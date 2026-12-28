
CREATE OR REPLACE FUNCTION public.pv_emergency_finish_public_broadcast(
  p_incident_id uuid,
  p_status text,
  p_telegram_message_id bigint DEFAULT NULL,
  p_error text DEFAULT NULL
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path TO 'pg_catalog','public','private'
AS $function$
BEGIN
  IF coalesce(auth.role(),'') <> 'service_role' THEN
    RAISE EXCEPTION 'service_role_only';
  END IF;
  IF p_status NOT IN ('sent','failed') THEN
    RAISE EXCEPTION 'invalid_broadcast_status';
  END IF;

  UPDATE private.pv_emergency_public_broadcasts
  SET status=p_status,
      telegram_message_id=CASE WHEN p_status='sent' THEN p_telegram_message_id ELSE telegram_message_id END,
      last_error=CASE WHEN p_status='failed' THEN left(coalesce(p_error,'telegram_delivery_failed'),300) ELSE NULL END,
      updated_at=now()
  WHERE incident_id=p_incident_id;

  IF NOT FOUND THEN RETURN false; END IF;

  INSERT INTO private.pv_emergency_audit_log(actor_id,action,incident_id,details)
  VALUES (
    NULL,
    CASE WHEN p_status='sent' THEN 'public_telegram_broadcast_sent' ELSE 'public_telegram_broadcast_failed' END,
    p_incident_id,
    jsonb_build_object(
      'telegram_message_id',p_telegram_message_id,
      'error',CASE WHEN p_status='failed' THEN left(coalesce(p_error,''),300) ELSE NULL END
    )
  );
  RETURN true;
END;
$function$;
