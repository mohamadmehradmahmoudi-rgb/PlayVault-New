-- Prevent newly chosen display names from colliding with another account.
-- Existing duplicate names are intentionally preserved; unchanged legacy values remain valid.
create or replace function public.pv_guard_unique_display_name()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_user_id uuid;
  v_name text;
  v_old_name text;
begin
  v_user_id := coalesce((to_jsonb(new)->>'id')::uuid, (to_jsonb(new)->>'user_id')::uuid);
  v_name := lower(btrim(coalesce(new.display_name, '')));
  if v_name = '' then
    return new;
  end if;

  if tg_op = 'UPDATE' then
    v_old_name := lower(btrim(coalesce(old.display_name, '')));
    if v_old_name = v_name then
      return new;
    end if;
  end if;

  perform pg_advisory_xact_lock(hashtextextended(v_name, 0));

  if exists (
    select 1 from public.profiles p
    where p.id <> v_user_id
      and lower(btrim(coalesce(p.display_name, ''))) = v_name
  ) or exists (
    select 1 from public.pv21_profiles p
    where p.user_id <> v_user_id
      and lower(btrim(coalesce(p.display_name, ''))) = v_name
  ) then
    raise exception using
      errcode = '23505',
      message = 'DISPLAY_NAME_ALREADY_TAKEN',
      detail = 'Choose another display name; existing accounts keep their current names.';
  end if;

  return new;
end;
$$;

drop trigger if exists pv_guard_unique_display_name_profiles on public.profiles;
create trigger pv_guard_unique_display_name_profiles
before insert or update of display_name on public.profiles
for each row execute function public.pv_guard_unique_display_name();

drop trigger if exists pv_guard_unique_display_name_pv21_profiles on public.pv21_profiles;
create trigger pv_guard_unique_display_name_pv21_profiles
before insert or update of display_name on public.pv21_profiles
for each row execute function public.pv_guard_unique_display_name();

revoke all on function public.pv_guard_unique_display_name() from public, anon, authenticated;

comment on function public.pv_guard_unique_display_name() is
'Prevents newly assigned display names from colliding across profiles and pv21_profiles while preserving pre-existing duplicate names when unchanged.';
