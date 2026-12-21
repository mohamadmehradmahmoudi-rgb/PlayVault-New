-- PlayVault private Storage upload quarantine schema snapshot.
-- Applied to production project cjtfzplxfbyqhqtwwjlv on 2026-12-21.
-- Reapply only through a reviewed Supabase migration.

create table if not exists private.pv_storage_scan_queue (
  id uuid primary key default gen_random_uuid(),
  storage_object_id uuid,
  bucket_id text not null check (bucket_id in ('pv-game-files','pv24-payment-proofs')),
  object_name text not null,
  status text not null default 'pending' check (status in ('pending','clean','quarantined','error')),
  sha256 text,
  scanner text,
  scan_detail text,
  attempts integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  scanned_at timestamptz,
  unique(bucket_id, object_name),
  check (sha256 is null or sha256 ~ '^[a-f0-9]{64}$')
);

alter table private.pv_storage_scan_queue enable row level security;
revoke all on table private.pv_storage_scan_queue from public, anon, authenticated;
grant usage on schema private to service_role;
grant select, insert, update on table private.pv_storage_scan_queue to service_role;

create or replace function private.pv_enqueue_storage_scan()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
begin
  if new.bucket_id in ('pv-game-files','pv24-payment-proofs') then
    insert into private.pv_storage_scan_queue
      (storage_object_id, bucket_id, object_name, status, sha256, scanner, scan_detail, attempts, scanned_at, updated_at)
    values
      (new.id, new.bucket_id, new.name, 'pending', null, null, null, 0, null, now())
    on conflict (bucket_id, object_name) do update
      set storage_object_id = excluded.storage_object_id,
          status = 'pending',
          sha256 = null,
          scanner = null,
          scan_detail = null,
          attempts = 0,
          scanned_at = null,
          updated_at = now();
  end if;
  return new;
end;
$$;

drop trigger if exists pv_storage_scan_queue_after_insert on storage.objects;
create trigger pv_storage_scan_queue_after_insert
after insert or update of bucket_id, name, metadata, user_metadata, version on storage.objects
for each row
when (new.bucket_id in ('pv-game-files','pv24-payment-proofs'))
execute function private.pv_enqueue_storage_scan();

create or replace function private.pv_storage_object_is_clean(p_bucket_id text, p_object_name text)
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, private
as $$
  select exists (
    select 1
    from private.pv_storage_scan_queue q
    where q.bucket_id = p_bucket_id
      and q.object_name = p_object_name
      and q.status = 'clean'
  );
$$;

revoke all on function private.pv_storage_object_is_clean(text,text) from public, anon;
grant execute on function private.pv_storage_object_is_clean(text,text) to authenticated;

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
  p_id uuid, p_status text, p_sha256 text, p_detail text, p_attempts integer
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
    'id', v_row.id, 'bucket_id', v_row.bucket_id,
    'object_name', v_row.object_name, 'status', v_row.status,
    'scanned_at', v_row.scanned_at
  );
end;
$$;

revoke all on function public.pv_storage_scan_list_pending() from public, anon, authenticated;
revoke all on function public.pv_storage_scan_record_result(uuid,text,text,text,integer) from public, anon, authenticated;
grant execute on function public.pv_storage_scan_list_pending() to service_role;
grant execute on function public.pv_storage_scan_record_result(uuid,text,text,text,integer) to service_role;

drop policy if exists pv24_proofs_read_own_or_admin on storage.objects;
create policy pv24_proofs_read_own_or_admin
on storage.objects for select to authenticated
using (
  bucket_id = 'pv24-payment-proofs'
  and private.pv_storage_object_is_clean(bucket_id, name)
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or pv22_is_admin()
  )
);

drop policy if exists pv_game_files_read_authorized on storage.objects;
create policy pv_game_files_read_authorized
on storage.objects for select to authenticated
using (
  bucket_id = 'pv-game-files'
  and private.pv_storage_object_is_clean(bucket_id, name)
  and (
    pv22_is_admin()
    or exists (
      select 1 from public.games g
      where g.storage_path = objects.name
        and g.published = true
        and g.distribution_status = 'authorized_file'
        and (
          g.pro_required = false
          or exists (
            select 1 from public.pv21_subscriptions s
            where s.user_id = (select auth.uid())
              and s.plan = 'plus'
              and s.status = 'active'
              and (s.ends_at is null or s.ends_at > now())
          )
        )
    )
  )
);

-- Trigger functions are not callable directly by client roles.
revoke all on function private.pv_enqueue_storage_scan() from public, anon, authenticated;
