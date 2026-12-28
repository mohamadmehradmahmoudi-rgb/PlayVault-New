
create or replace function public.pv_storage_scan_list_pending()
returns table(id uuid, bucket_id text, object_name text, attempts integer)
language sql
stable
security definer
set search_path = pg_catalog, private
as $$
  select q.id, q.bucket_id, q.object_name, q.attempts
  from private.pv_storage_scan_queue q
  where q.status in ('pending','error')
    and q.attempts < 5
    and q.bucket_id in ('pv-game-files','pv24-payment-proofs')
  order by q.created_at asc
  limit 50;
$$;

create or replace function public.pv_storage_scan_record_result(
  p_id uuid,
  p_status text,
  p_sha256 text,
  p_detail text,
  p_attempts integer
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
declare
  v_row private.pv_storage_scan_queue%rowtype;
begin
  if p_status not in ('clean','quarantined','error')
     or p_attempts not between 1 and 5
     or (p_status <> 'error' and coalesce(p_sha256,'') !~ '^[a-f0-9]{64}$')
     or length(coalesce(p_detail,'')) > 500 then
    raise exception 'invalid_scan_result';
  end if;

  update private.pv_storage_scan_queue q
  set status = p_status,
      sha256 = nullif(p_sha256,''),
      scanner = 'ClamAV',
      scan_detail = nullif(p_detail,''),
      attempts = p_attempts,
      scanned_at = now(),
      updated_at = now()
  where q.id = p_id
    and q.bucket_id in ('pv-game-files','pv24-payment-proofs')
  returning q.* into v_row;

  if not found then return null; end if;

  return jsonb_build_object(
    'id', v_row.id,
    'bucket_id', v_row.bucket_id,
    'object_name', v_row.object_name,
    'status', v_row.status,
    'scanned_at', v_row.scanned_at
  );
end;
$$;

revoke all on function public.pv_storage_scan_list_pending() from public, anon, authenticated;
revoke all on function public.pv_storage_scan_record_result(uuid,text,text,text,integer) from public, anon, authenticated;
grant execute on function public.pv_storage_scan_list_pending() to service_role;
grant execute on function public.pv_storage_scan_record_result(uuid,text,text,text,integer) to service_role;
