-- Keep one canonical auth profile-sync trigger; it also covers email changes.
drop trigger if exists pv_sync_profile_display_name_on_auth_user on auth.users;
notify pgrst,'reload schema';
