-- PlayVault: explicitly restrict sensitive SECURITY DEFINER RPCs to authenticated callers.
-- Existing function bodies retain their per-user / MFA / admin checks.
-- Remove inherited PUBLIC and anonymous execution; preserve authenticated execution.
REVOKE ALL ON FUNCTION public.pv_ai_consume_rate_limit() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv_ai_search_knowledge(text, integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv22_admin_analytics() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv22_admin_apply_sanction(uuid, text, text, integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv22_is_admin() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv24_admin_recent_audit(integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv24_admin_review_order(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv24_admin_save_payment_settings(text, text, text, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv24_create_order(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv24_my_plan() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv24_submit_proof(uuid, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv246_admin_login_analytics() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv246_record_login(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv246_touch_presence(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv2645_search_players(text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.pv2647_send_dm(uuid, text) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.pv_ai_consume_rate_limit() TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv_ai_search_knowledge(text, integer) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.pv22_admin_analytics() TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv22_admin_apply_sanction(uuid, text, text, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv22_is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv24_admin_recent_audit(integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv24_admin_review_order(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv24_admin_save_payment_settings(text, text, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv24_create_order(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv24_my_plan() TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv24_submit_proof(uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv246_admin_login_analytics() TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv246_record_login(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv246_touch_presence(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv2645_search_players(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.pv2647_send_dm(uuid, text) TO authenticated;
