create table if not exists public.pv_next_community_rooms (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  room_type text not null default 'game',
  game_key text,
  created_by uuid references auth.users(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint pv_next_rooms_slug_format check (slug ~ '^[a-z0-9][a-z0-9-]{1,99}$'),
  constraint pv_next_rooms_title_length check (char_length(btrim(title)) between 2 and 50),
  constraint pv_next_rooms_description_length check (char_length(description) <= 500),
  constraint pv_next_rooms_type_check check (room_type in ('general','game','group'))
);

create table if not exists public.pv_next_room_members (
  room_id uuid not null references public.pv_next_community_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  constraint pv_next_room_members_pkey primary key (room_id,user_id)
);
create index if not exists pv_next_room_members_user_idx
  on public.pv_next_room_members(user_id,joined_at desc);

create table if not exists public.pv_next_room_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.pv_next_community_rooms(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  constraint pv_next_room_messages_body_length check (char_length(btrim(body)) between 1 and 1000)
);
create index if not exists pv_next_room_messages_room_created_idx
  on public.pv_next_room_messages(room_id,created_at desc);

alter table public.pv_next_community_rooms enable row level security;
alter table public.pv_next_room_members enable row level security;
alter table public.pv_next_room_messages enable row level security;

drop policy if exists pv_next_rooms_read_active on public.pv_next_community_rooms;
create policy pv_next_rooms_read_active on public.pv_next_community_rooms
  for select to authenticated using (is_active);
drop policy if exists pv_next_rooms_create_own_group on public.pv_next_community_rooms;
create policy pv_next_rooms_create_own_group on public.pv_next_community_rooms
  for insert to authenticated
  with check (room_type='group' and created_by=(select auth.uid()));

drop policy if exists pv_next_room_members_read_self on public.pv_next_room_members;
create policy pv_next_room_members_read_self on public.pv_next_room_members
  for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists pv_next_room_members_join_self on public.pv_next_room_members;
create policy pv_next_room_members_join_self on public.pv_next_room_members
  for insert to authenticated with check (user_id=(select auth.uid()));

drop policy if exists pv_next_room_messages_read_member on public.pv_next_room_messages;
create policy pv_next_room_messages_read_member on public.pv_next_room_messages
  for select to authenticated using (
    exists (select 1 from public.pv_next_room_members m
      where m.room_id=pv_next_room_messages.room_id and m.user_id=(select auth.uid()))
  );
drop policy if exists pv_next_room_messages_insert_member on public.pv_next_room_messages;
create policy pv_next_room_messages_insert_member on public.pv_next_room_messages
  for insert to authenticated with check (
    user_id=(select auth.uid()) and exists (
      select 1 from public.pv_next_room_members m
      where m.room_id=pv_next_room_messages.room_id and m.user_id=(select auth.uid())
    )
  );

revoke all on table public.pv_next_community_rooms, public.pv_next_room_members, public.pv_next_room_messages from anon, public;
grant select,insert on table public.pv_next_community_rooms to authenticated;
grant select,insert on table public.pv_next_room_members to authenticated;
grant select,insert on table public.pv_next_room_messages to authenticated;

insert into public.pv_next_community_rooms(slug,title,description,room_type,game_key)
values
 ('general','اتاق عمومی PlayVault','گفت‌وگوی عمومی جامعه PlayVault.','general',null),
 ('game-minecraft','Minecraft','ساخت‌وساز، بقا و تجربه‌های Minecraft.','game','minecraft'),
 ('game-roblox','Roblox','بازی‌ها و تجربه‌های Roblox.','game','roblox'),
 ('game-gta','GTA','گفت‌وگو درباره دنیای GTA.','game','gta'),
 ('game-fortnite','Fortnite','گفت‌وگو درباره Fortnite.','game','fortnite')
on conflict (slug) do update set
 title=excluded.title,
 description=excluded.description,
 room_type=excluded.room_type,
 game_key=excluded.game_key,
 is_active=true;

notify pgrst, 'reload schema';
