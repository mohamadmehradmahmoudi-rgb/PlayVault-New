
DO $pv34$
DECLARE
  v_oid regprocedure;
  v_def text;
  v_old text;
  v_new text;
  v_targets text[][] := ARRAY[
    ARRAY['public.pv22_admin_analytics()','IF auth.uid() IS NULL OR NOT EXISTS (','IF auth.uid() IS NULL OR coalesce(auth.jwt()->>''aal'',''aal1'') <> ''aal2'' OR NOT EXISTS ('],
    ARRAY['public.pv22_admin_apply_sanction(uuid,text,text,integer)','IF auth.uid() IS NULL OR NOT public.pv22_is_admin() THEN','IF auth.uid() IS NULL OR coalesce(auth.jwt()->>''aal'',''aal1'') <> ''aal2'' OR NOT public.pv22_is_admin() THEN'],
    ARRAY['public.pv246_admin_login_analytics()','IF NOT coalesce(public.pv22_is_admin(), false) THEN','IF coalesce(auth.jwt()->>''aal'',''aal1'') <> ''aal2'' OR NOT coalesce(public.pv22_is_admin(), false) THEN'],
    ARRAY['public.pv24_admin_recent_audit(integer)','IF auth.uid() IS NULL OR NOT public.pv22_is_admin() THEN','IF auth.uid() IS NULL OR coalesce(auth.jwt()->>''aal'',''aal1'') <> ''aal2'' OR NOT public.pv22_is_admin() THEN'],
    ARRAY['public.pv24_admin_review_order(uuid,text)','IF auth.uid() IS NULL OR NOT public.pv22_is_admin() THEN','IF auth.uid() IS NULL OR coalesce(auth.jwt()->>''aal'',''aal1'') <> ''aal2'' OR NOT public.pv22_is_admin() THEN'],
    ARRAY['public.pv24_admin_save_payment_settings(text,text,text,boolean)','IF auth.uid() IS NULL OR NOT public.pv22_is_admin() THEN','IF auth.uid() IS NULL OR coalesce(auth.jwt()->>''aal'',''aal1'') <> ''aal2'' OR NOT public.pv22_is_admin() THEN']
  ];
  i integer;
BEGIN
  FOR i IN 1..array_length(v_targets,1) LOOP
    v_oid := v_targets[i][1]::regprocedure;
    v_def := pg_get_functiondef(v_oid);
    v_old := v_targets[i][2];
    v_new := v_targets[i][3];
    IF position(v_old in v_def)=0 THEN
      RAISE EXCEPTION 'Expected security guard not found in %', v_targets[i][1];
    END IF;
    v_def := replace(v_def,v_old,v_new);
    EXECUTE v_def;
  END LOOP;
END
$pv34$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM authenticated;
REVOKE EXECUTE ON FUNCTION public.pv2633_record_daily_visit() FROM authenticated;
