REVOKE ALL ON FUNCTION public.pv_emergency_set_safe_mode(boolean,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pv_emergency_set_safe_mode(boolean,text) TO authenticated;
REVOKE ALL ON FUNCTION public.pv_prepare_playvault_security_alert(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.pv_prepare_playvault_security_alert(text) TO service_role;
