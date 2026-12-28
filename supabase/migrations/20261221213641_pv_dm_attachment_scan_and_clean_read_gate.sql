create or replace function private.pv_enqueue_storage_scan()
returns trigger language plpgsql security definer
set search_path to 'pg_catalog','private'
as $$
begin
  if new.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments') then
    insert into private.pv_storage_scan_queue
      (storage_object_id,bucket_id,object_name,status,sha256,scanner,scan_detail,attempts,scanned_at,updated_at)
    values (new.id,new.bucket_id,new.name,'pending',null,null,null,0,null,now())
    on conflict (bucket_id,object_name) do update
      set storage_object_id=excluded.storage_object_id,status='pending',sha256=null,
          scanner=null,scan_detail=null,attempts=0,scanned_at=null,updated_at=now();
  end if;
  return new;
end;
$$;

create or replace function public.pv_storage_scan_list_pending()
returns table(id uuid,bucket_id text,object_name text,attempts integer)
language sql stable security definer
set search_path to 'pg_catalog','private'
as $$
  select q.id,q.bucket_id,q.object_name,q.attempts
  from private.pv_storage_scan_queue q
  where q.status in ('pending','error') and q.attempts<5
    and q.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments')
  order by q.created_at asc limit 50;
$$;

create or replace function public.pv_storage_scan_record_result(
  p_id uuid,p_status text,p_sha256 text,p_detail text,p_attempts integer
) returns jsonb
language plpgsql security definer
set search_path to 'pg_catalog','private'
as $$
declare v_row private.pv_storage_scan_queue%rowtype;
begin
  if p_status not in ('clean','quarantined','error')
     or p_attempts not between 1 and 5
     or (p_status<>'error' and coalesce(p_sha256,'') !~ '^[a-f0-9]{64}$')
     or length(coalesce(p_detail,''))>500 then
    raise exception 'invalid_scan_result';
  end if;
  update private.pv_storage_scan_queue q
  set status=p_status,sha256=nullif(p_sha256,''),scanner='ClamAV',
      scan_detail=nullif(p_detail,''),attempts=p_attempts,scanned_at=now(),updated_at=now()
  where q.id=p_id and q.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments')
  returning q.* into v_row;
  if not found then return null; end if;
  return jsonb_build_object('id',v_row.id,'bucket_id',v_row.bucket_id,
    'object_name',v_row.object_name,'status',v_row.status,'scanned_at',v_row.scanned_at);
end;
$$;

drop policy if exists pv_dm_attachments_read on storage.objects;
create policy pv_dm_attachments_read on storage.objects
for select to authenticated
using (
  bucket_id='pv-dm-attachments'
  and private.pv_storage_object_is_clean(bucket_id,name)
  and (
    (storage.foldername(name))[1]=auth.uid()::text
    or (storage.foldername(name))[2]=auth.uid()::text
  )
  and exists (
    select 1 from public.pv22_dm_messages m
    where m.attachments @> jsonb_build_array(jsonb_build_object('path',objects.name))
      and (
        (m.sender_id=auth.uid() and m.receiver_id=(storage.foldername(objects.name))[2]::uuid)
        or (m.receiver_id=auth.uid() and m.sender_id=(storage.foldername(objects.name))[1]::uuid)
      )
  )
);
