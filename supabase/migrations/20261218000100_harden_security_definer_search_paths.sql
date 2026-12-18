-- PlayVault security hardening
-- Applied to Supabase project cjtfzplxfbyqhqtwwjlv on 2026-12-18.
-- Tighten SECURITY DEFINER function search_path values to trusted schemas only.
-- Tables intentionally lacking RLS policies remain restricted to service_role via grants.

ALTER FUNCTION public.pv_prepare_playvault_broadcast(text,text,text,boolean,boolean)
  SET search_path = pg_catalog;
ALTER FUNCTION public.pv_prepare_playvault_security_alert(text)
  SET search_path = pg_catalog;
ALTER FUNCTION public.pv_prepare_welcome_broadcast(text,text)
  SET search_path = pg_catalog;
ALTER FUNCTION public.pv_queue_security_alert_event(text,text,text,text)
  SET search_path = pg_catalog;
ALTER FUNCTION public.pv_verify_security_alert_secret(text)
  SET search_path = pg_catalog;
ALTER FUNCTION public.pv_watch_admin_roster_changes()
  SET search_path = pg_catalog;
ALTER FUNCTION public.pv_watch_auth_security_events()
  SET search_path = pg_catalog;
ALTER FUNCTION public.pv_watch_security_ddl()
  SET search_path = pg_catalog;
ALTER FUNCTION public.pv_watch_security_drop()
  SET search_path = pg_catalog;
ALTER FUNCTION public.pv31_telegram_ai_consume_rate_limit(bigint)
  SET search_path = pg_catalog;
ALTER FUNCTION public.pv33_enforce_write_rate_limit()
  SET search_path = pg_catalog, auth;
ALTER FUNCTION public.pv_ai_search_knowledge(text,integer)
  SET search_path = pg_catalog, auth;

-- No RLS policies were added to server-only tables:
-- their current grants expose them only to service_role, not anon/authenticated.
