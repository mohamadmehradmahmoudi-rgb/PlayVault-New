
create table if not exists private.pv31_telegram_ai_rate_limits (
  telegram_user_id bigint primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0)
);

revoke all on table private.pv31_telegram_ai_rate_limits from public, anon, authenticated;
grant all on table private.pv31_telegram_ai_rate_limits to service_role;

create or replace function public.pv31_telegram_ai_consume_rate_limit(p_telegram_user_id bigint)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, private
as $function$
declare
  v_count integer;
begin
  if p_telegram_user_id is null or p_telegram_user_id <= 0 then
    return false;
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_telegram_user_id::text, 9317));

  insert into private.pv31_telegram_ai_rate_limits(telegram_user_id, window_started_at, request_count)
  values (p_telegram_user_id, now(), 1)
  on conflict (telegram_user_id) do update set
    window_started_at = case
      when private.pv31_telegram_ai_rate_limits.window_started_at < now() - interval '1 minute' then now()
      else private.pv31_telegram_ai_rate_limits.window_started_at
    end,
    request_count = case
      when private.pv31_telegram_ai_rate_limits.window_started_at < now() - interval '1 minute' then 1
      else private.pv31_telegram_ai_rate_limits.request_count + 1
    end
  returning request_count into v_count;

  return v_count <= 6;
end;
$function$;

revoke all on function public.pv31_telegram_ai_consume_rate_limit(bigint) from public, anon, authenticated;
grant execute on function public.pv31_telegram_ai_consume_rate_limit(bigint) to service_role;
