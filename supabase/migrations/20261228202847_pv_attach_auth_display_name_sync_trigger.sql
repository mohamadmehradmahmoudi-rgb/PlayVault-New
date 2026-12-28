drop trigger if exists pv_sync_profile_display_name_on_auth_user on auth.users;
create trigger pv_sync_profile_display_name_on_auth_user
after insert or update of raw_user_meta_data on auth.users
for each row execute function private.pv_sync_profile_display_name();
notify pgrst,'reload schema';
