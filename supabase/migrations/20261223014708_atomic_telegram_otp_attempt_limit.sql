
create or replace function public.pv_telegram_auth_consume_attempt(p_request_id uuid)
returns smallint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_attempts smallint;
begin
  update public.pv_telegram_auth_challenges
     set attempts = attempts + 1
   where request_id = p_request_id
     and status = 'code_sent'
     and expires_at > pg_catalog.now()
     and attempts < 5
  returning attempts into v_attempts;
  return v_attempts;
end;
$$;

revoke all on function public.pv_telegram_auth_consume_attempt(uuid) from public, anon, authenticated;
grant execute on function public.pv_telegram_auth_consume_attempt(uuid) to service_role;
