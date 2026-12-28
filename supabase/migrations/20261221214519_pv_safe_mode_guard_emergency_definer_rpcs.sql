DO $guard$
DECLARE
  v_signature regprocedure;
  v_def text;
  v_new text;
BEGIN
  FOREACH v_signature IN ARRAY ARRAY[
    'public.pv_emergency_acknowledge(uuid)'::regprocedure,
    'public.pv_emergency_admin_dashboard()'::regprocedure
  ]
  LOOP
    v_def := pg_get_functiondef(v_signature);
    IF position('private.pv_emergency_access_allowed()' in v_def)=0 THEN
      v_new := regexp_replace(
        v_def,
        '(?im)(^[ \t]*BEGIN[ \t]*\r?$)',
        E'\\1\n  IF NOT private.pv_emergency_access_allowed() THEN RAISE EXCEPTION ''PlayVault Safe Mode is active'' USING ERRCODE = ''42501''; END IF;',
        'mi'
      );
      IF v_new=v_def THEN
        RAISE EXCEPTION 'Unable to add Safe Mode guard to %',v_signature;
      END IF;
      EXECUTE v_new;
    END IF;
  END LOOP;
END
$guard$;
