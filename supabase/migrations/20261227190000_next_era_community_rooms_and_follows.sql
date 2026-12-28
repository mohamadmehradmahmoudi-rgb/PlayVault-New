-- PlayVault NEXT ERA: community rooms, game groups, and follows.
-- Apply through the reviewed Supabase migration workflow before enabling the UI in production.

create table if not exists public.pv_next_community_rooms (
 id uuid primary key default gen_random_uuid(),
 slug text not null unique check (char_length(btrim(slug)) between 3 and 90),
 title text not null check (char_length(btrim(title)) between 2 and 50),
 description text not null default '' check (char_length(description) <= 180),
 room_type text not null default 'game' check (room_type in ('general','game','group')),
 game_key text,
 created_by uuid references auth.users(id) on delete set null,
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);
create index if not exists pv_next_rooms_active_idx on public.pv_next_community_rooms(is_active,room_type,created_at);

create table if not exists public.pv_next_room_members (
 room_id uuid not null references public.pv_next_community_rooms(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 joined_at timestamptz not null default now(),
 primary key(room_id,user_id)
);
create index if not exists pv_next_room_members_user_idx on public.pv_next_room_members(user_id,joined_at desc);

create table if not exists public.pv_next_room_messages (
 id uuid primary key default gen_random_uuid(),
 room_id uuid not null references public.pv_next_community_rooms(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 body text not null check (char_length(btrim(body)) between 1 and 1000),
 created_at timestamptz not null default now()
);
create index if not exists pv_next_room_messages_room_time_idx on public.pv_next_room_messages(room_id,created_at desc);

create table if not exists public.pv_next_follows (
 follower_id uuid not null references auth.users(id) on delete cascade,
 followed_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(),
 primary key(follower_id,followed_id),
 constraint pv_next_follows_no_self check (follower_id <> followed_id)
);
create index if not exists pv_next_follows_followed_idx on public.pv_next_follows(followed_id,created_at desc);

insert into public.pv_next_community_rooms(slug,title,description,room_type,game_key)
values
 ('general','گفت‌وگوی عمومی','گفت‌وگوی آزاد درباره بازی‌ها و دنیای گیمینگ.','general',null),
 ('minecraft','Minecraft','ساخت‌وساز، بقا و تجربه‌های Minecraft.','game','minecraft'),
 ('call-of-duty','Call of Duty','بحث و هماهنگی برای بازی‌های Call of Duty.','game','call-of-duty'),
 ('free-fire','Free Fire','گفت‌وگو و پیدا کردن هم‌تیمی برای Free Fire.','game','free-fire'),
 ('indie-games','بازی‌های مستقل','کشف بازی‌های مستقل و پیشنهادهای تازه.','game','indie')
on conflict(slug) do update set title=excluded.title,description=excluded.description,room_type=excluded.room_type,game_key=excluded.game_key;

alter table public.pv_next_community_rooms enable row level security;
alter table public.pv_next_room_members enable row level security;
alter table public.pv_next_room_messages enable row level security;
alter table public.pv_next_follows enable row level security;

revoke all on public.pv_next_community_rooms,public.pv_next_room_members,public.pv_next_room_messages,public.pv_next_follows from anon,authenticated;
grant select,insert,update,delete on public.pv_next_community_rooms to authenticated;
grant select,insert,delete on public.pv_next_room_members to authenticated;
grant select,insert,update,delete on public.pv_next_room_messages to authenticated;
grant select,insert,delete on public.pv_next_follows to authenticated;

drop policy if exists pv_next_rooms_read on public.pv_next_community_rooms;
create policy pv_next_rooms_read on public.pv_next_community_rooms for select to authenticated using (is_active);
drop policy if exists pv_next_rooms_create_group on public.pv_next_community_rooms;
create policy pv_next_rooms_create_group on public.pv_next_community_rooms for insert to authenticated with check (room_type='group' and created_by=(select auth.uid()));
drop policy if exists pv_next_rooms_update_own_group on public.pv_next_community_rooms;
create policy pv_next_rooms_update_own_group on public.pv_next_community_rooms for update to authenticated using (room_type='group' and created_by=(select auth.uid())) with check (room_type='group' and created_by=(select auth.uid()));
drop policy if exists pv_next_rooms_delete_own_group on public.pv_next_community_rooms;
create policy pv_next_rooms_delete_own_group on public.pv_next_community_rooms for delete to authenticated using (room_type='group' and created_by=(select auth.uid()));

drop policy if exists pv_next_members_read_own on public.pv_next_room_members;
create policy pv_next_members_read_own on public.pv_next_room_members for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists pv_next_members_join_self on public.pv_next_room_members;
create policy pv_next_members_join_self on public.pv_next_room_members for insert to authenticated with check (user_id=(select auth.uid()) and exists(select 1 from public.pv_next_community_rooms r where r.id=room_id and r.is_active));
drop policy if exists pv_next_members_leave_self on public.pv_next_room_members;
create policy pv_next_members_leave_self on public.pv_next_room_members for delete to authenticated using (user_id=(select auth.uid()));

drop policy if exists pv_next_messages_read_members on public.pv_next_room_messages;
create policy pv_next_messages_read_members on public.pv_next_room_messages for select to authenticated using (exists(select 1 from public.pv_next_room_members m where m.room_id=pv_next_room_messages.room_id and m.user_id=(select auth.uid())));
drop policy if exists pv_next_messages_send_member on public.pv_next_room_messages;
create policy pv_next_messages_send_member on public.pv_next_room_messages for insert to authenticated with check (user_id=(select auth.uid()) and exists(select 1 from public.pv_next_room_members m where m.room_id=pv_next_room_messages.room_id and m.user_id=(select auth.uid())));
drop policy if exists pv_next_messages_edit_own on public.pv_next_room_messages;
create policy pv_next_messages_edit_own on public.pv_next_room_messages for update to authenticated using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()) and exists(select 1 from public.pv_next_room_members m where m.room_id=pv_next_room_messages.room_id and m.user_id=(select auth.uid())));
drop policy if exists pv_next_messages_delete_own on public.pv_next_room_messages;
create policy pv_next_messages_delete_own on public.pv_next_room_messages for delete to authenticated using (user_id=(select auth.uid()));

drop policy if exists pv_next_follows_read_related on public.pv_next_follows;
create policy pv_next_follows_read_related on public.pv_next_follows for select to authenticated using (follower_id=(select auth.uid()) or followed_id=(select auth.uid()));
drop policy if exists pv_next_follows_add_self on public.pv_next_follows;
create policy pv_next_follows_add_self on public.pv_next_follows for insert to authenticated with check (follower_id=(select auth.uid()) and followed_id<>(select auth.uid()));
drop policy if exists pv_next_follows_remove_self on public.pv_next_follows;
create policy pv_next_follows_remove_self on public.pv_next_follows for delete to authenticated using (follower_id=(select auth.uid()));

drop policy if exists pv_next_rooms_emergency_lock on public.pv_next_community_rooms;
create policy pv_next_rooms_emergency_lock on public.pv_next_community_rooms as restrictive for all to authenticated using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed());
drop policy if exists pv_next_members_emergency_lock on public.pv_next_room_members;
create policy pv_next_members_emergency_lock on public.pv_next_room_members as restrictive for all to authenticated using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed());
drop policy if exists pv_next_messages_emergency_lock on public.pv_next_room_messages;
create policy pv_next_messages_emergency_lock on public.pv_next_room_messages as restrictive for all to authenticated using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed());
drop policy if exists pv_next_follows_emergency_lock on public.pv_next_follows;
create policy pv_next_follows_emergency_lock on public.pv_next_follows as restrictive for all to authenticated using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed());
