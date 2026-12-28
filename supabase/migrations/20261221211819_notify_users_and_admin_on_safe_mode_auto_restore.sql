create or replace function private.pv_emergency_expire_safe_mode()
returns integer
language plpgsql
security definer
set search_path to 'pg_catalog','public','private','vault','net'
as $function$
declare
  v_count integer := 0;
  v_until timestamptz;
  v_now timestamptz := now();
  v_secret text;
  v_event_key text;
  v_request_id bigint;
begin
  select safe_mode_until
    into v_until
  from private.pv_emergency_state
  where singleton = true
  for update;

  if v_until is not null and v_until <= v_now then
    update private.pv_emergency_state
    set safe_mode_until = null, updated_at = v_now
    where singleton = true
      and safe_mode_until is not null
      and safe_mode_until <= v_now;

    if found then
      v_count := 1;
      v_event_key := 'auto-safe-mode-off:' || to_char(v_now,'YYYYMMDDHH24MISS');

      insert into private.pv_emergency_audit_log(actor_id,action,details)
      values (
        null,
        'safe_mode_automatically_expired',
        jsonb_build_object('expired_at',v_now,'automatic_restore',true)
      );

      insert into public.pv21_notifications(user_id,title,body,idempotency_key)
      select
        u.id,
        '✅ PlayVault به‌صورت خودکار به حالت عادی بازگشت',
        'زمان پنج‌ساعتهٔ حالت امن به پایان رسید. دسترسی عادی سایت به‌صورت خودکار بازگردانده شد.',
        v_event_key || ':' || u.id::text
      from auth.users u
      on conflict (idempotency_key) do nothing;

      select decrypted_secret
        into v_secret
      from vault.decrypted_secrets
      where name = 'playvault_security_alert_webhook_secret'
      limit 1;

      if v_secret is not null and length(v_secret) >= 32 then
        v_request_id := net.http_post(
          url := 'https://cjtfzplxfbyqhqtwwjlv.supabase.co/functions/v1/playvault-security-alert',
          body := jsonb_build_object(
            'event_key',v_event_key,
            'source','owner-manual-safe-mode',
            'title','✅ PlayVault به‌صورت خودکار به حالت عادی بازگشت',
            'summary','زمان پنج‌ساعتهٔ حالت امن به پایان رسید و دسترسی عادی کاربران بازگردانده شد.',
            'target_role','owner',
            'risk_score',20,
            'confidence_score',100,
            'evidence',jsonb_build_object('mode','automatic_restore','expired_at',v_until,'restored_at',v_now)
          ),
          headers := jsonb_build_object(
            'Content-Type','application/json',
            'x-playvault-release-secret',v_secret
          ),
          timeout_milliseconds := 12000
        );
      else
        raise warning 'PlayVault automatic Safe Mode restore: security alert webhook secret is not configured.';
      end if;
    end if;
  end if;

  return v_count;
end;
$function$;
