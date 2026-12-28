
alter table public.games
  add column if not exists price_status text not null default 'unknown',
  add column if not exists price_note text,
  add column if not exists platforms text[] not null default '{}',
  add column if not exists official_url text,
  add column if not exists store_url text,
  add column if not exists distribution_status text not null default 'link_only',
  add column if not exists storage_path text,
  add column if not exists pro_required boolean not null default false,
  add column if not exists popularity_score integer not null default 0,
  add column if not exists source_checked_at timestamptz,
  add column if not exists source_notes text;

alter table public.games
  drop constraint if exists games_price_status_check,
  add constraint games_price_status_check
    check (price_status in ('free','paid','free_to_play','unknown')),
  drop constraint if exists games_distribution_status_check,
  add constraint games_distribution_status_check
    check (distribution_status in ('link_only','authorized_file','not_verified')),
  drop constraint if exists games_popularity_score_check,
  add constraint games_popularity_score_check
    check (popularity_score between 0 and 100);

create index if not exists games_published_popularity_idx
  on public.games (published, popularity_score desc, title);
create index if not exists games_distribution_status_idx
  on public.games (distribution_status, pro_required)
  where published = true;

comment on column public.games.distribution_status is
  'Only authorized_file permits first-party downloads; link_only points to official stores; not_verified is not eligible for downloads.';
comment on column public.games.source_checked_at is
  'Last date the official pricing/platform/distribution source was checked.';

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('pv-game-files','pv-game-files',false,2147483648,
  array['application/zip','application/x-7z-compressed','application/vnd.rar','application/octet-stream'])
on conflict (id) do update set public=false, file_size_limit=2147483648,
  allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists pv_game_files_read_authorized on storage.objects;
create policy pv_game_files_read_authorized
on storage.objects for select to authenticated
using (
  bucket_id = 'pv-game-files'
  and (
    public.pv22_is_admin()
    or exists (
      select 1 from public.games g
      where g.storage_path = storage.objects.name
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

drop policy if exists pv_game_files_admin_insert on storage.objects;
create policy pv_game_files_admin_insert
on storage.objects for insert to authenticated
with check (bucket_id = 'pv-game-files' and public.pv22_is_admin());

drop policy if exists pv_game_files_admin_update on storage.objects;
create policy pv_game_files_admin_update
on storage.objects for update to authenticated
using (bucket_id = 'pv-game-files' and public.pv22_is_admin())
with check (bucket_id = 'pv-game-files' and public.pv22_is_admin());

drop policy if exists pv_game_files_admin_delete on storage.objects;
create policy pv_game_files_admin_delete
on storage.objects for delete to authenticated
using (bucket_id = 'pv-game-files' and public.pv22_is_admin());
