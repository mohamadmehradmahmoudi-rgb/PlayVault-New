
create or replace function public.pv_merge_telegram_account(
  p_telegram_user_id bigint,
  p_target_user_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_source_user_id uuid;
  v_target_is_owner boolean;
  v_source_sub public.pv21_subscriptions%rowtype;
  v_target_sub public.pv21_subscriptions%rowtype;
  v_has_source_sub boolean := false;
  v_has_target_sub boolean := false;
begin
  if p_telegram_user_id is null or p_target_user_id is null then
    raise exception 'invalid_merge_request' using errcode = '22023';
  end if;

  select auth_user_id into v_source_user_id
  from public.pv_telegram_auth_identities
  where telegram_user_id = p_telegram_user_id
  for update;

  if v_source_user_id is null then
    raise exception 'telegram_identity_not_linked' using errcode = 'P0002';
  end if;
  if v_source_user_id = p_target_user_id then
    return jsonb_build_object('ok', true, 'already_linked', true, 'source_user_id', v_source_user_id);
  end if;

  select exists (
    select 1 from public.pv22_owners where user_id = p_target_user_id
    union all
    select 1 from public.profiles where id = p_target_user_id and lower(role) = 'owner'
  ) into v_target_is_owner;

  if not v_target_is_owner then
    raise exception 'merge_target_not_owner' using errcode = '42501';
  end if;

  if not exists (select 1 from auth.users where id = v_source_user_id)
     or not exists (select 1 from auth.users where id = p_target_user_id) then
    raise exception 'account_not_found' using errcode = 'P0002';
  end if;

  -- Keep the destination account's role and identity details authoritative.
  update public.profiles dst
     set display_name = coalesce(nullif(dst.display_name, ''), src.display_name)
    from public.profiles src
   where dst.id = p_target_user_id and src.id = v_source_user_id;

  -- Merge the secondary profile without overwriting a populated destination profile.
  insert into public.pv21_profiles(user_id, display_name, avatar, created_at, updated_at)
  select p_target_user_id, display_name, avatar, created_at, now()
    from public.pv21_profiles where user_id = v_source_user_id
  on conflict (user_id) do update
    set display_name = case
          when coalesce(nullif(public.pv21_profiles.display_name, ''), 'Player') = 'Player'
          then excluded.display_name else public.pv21_profiles.display_name end,
        avatar = case
          when coalesce(nullif(public.pv21_profiles.avatar, ''), '🎮') = '🎮'
          then excluded.avatar else public.pv21_profiles.avatar end,
        updated_at = now();
  delete from public.pv21_profiles where user_id = v_source_user_id;

  -- Preserve Pro/paid entitlement: use the strongest non-expired plan from either account.
  select * into v_source_sub from public.pv21_subscriptions where user_id = v_source_user_id;
  v_has_source_sub := found;
  select * into v_target_sub from public.pv21_subscriptions where user_id = p_target_user_id;
  v_has_target_sub := found;

  if v_has_source_sub and not v_has_target_sub then
    update public.pv21_subscriptions set user_id = p_target_user_id, updated_at = now()
    where user_id = v_source_user_id;
  elsif v_has_source_sub and v_has_target_sub then
    if (
      lower(coalesce(v_source_sub.plan, 'free')) <> 'free'
      and lower(coalesce(v_source_sub.status, '')) not in ('inactive','expired','cancelled','canceled','rejected','pending','pending_payment')
      and (v_source_sub.ends_at is null or v_source_sub.ends_at > now())
    ) and (
      lower(coalesce(v_target_sub.plan, 'free')) = 'free'
      or lower(coalesce(v_target_sub.status, '')) in ('inactive','expired','cancelled','canceled','rejected','pending','pending_payment')
      or (v_target_sub.ends_at is not null and v_target_sub.ends_at <= now())
      or (v_source_sub.ends_at is null and v_target_sub.ends_at is not null)
      or (v_source_sub.ends_at is not null and v_target_sub.ends_at is not null and v_source_sub.ends_at > v_target_sub.ends_at)
    ) then
      update public.pv21_subscriptions
         set plan = v_source_sub.plan,
             status = v_source_sub.status,
             starts_at = v_source_sub.starts_at,
             ends_at = v_source_sub.ends_at,
             provider = coalesce(v_source_sub.provider, provider),
             provider_reference = coalesce(v_source_sub.provider_reference, provider_reference),
             updated_at = now()
       where user_id = p_target_user_id;
    end if;
    delete from public.pv21_subscriptions where user_id = v_source_user_id;
  end if;

  -- Deduplicate composite-key records before moving them.
  delete from public.favorites s using public.favorites d
   where s.user_id = v_source_user_id and d.user_id = p_target_user_id and s.game_id = d.game_id;
  update public.favorites set user_id = p_target_user_id where user_id = v_source_user_id;

  delete from public.pv19_favorites s using public.pv19_favorites d
   where s.user_id = v_source_user_id and d.user_id = p_target_user_id and s.game_id = d.game_id;
  update public.pv19_favorites set user_id = p_target_user_id where user_id = v_source_user_id;

  delete from public.pv19_reviews s using public.pv19_reviews d
   where s.user_id = v_source_user_id and d.user_id = p_target_user_id and s.game_id = d.game_id;
  update public.pv19_reviews set user_id = p_target_user_id where user_id = v_source_user_id;

  delete from public.reviews s using public.reviews d
   where s.user_id = v_source_user_id and d.user_id = p_target_user_id and s.game_id = d.game_id;
  update public.reviews set user_id = p_target_user_id where user_id = v_source_user_id;

  delete from public.pv35_user_achievements s using public.pv35_user_achievements d
   where s.user_id = v_source_user_id and d.user_id = p_target_user_id
     and s.achievement_key = d.achievement_key;
  update public.pv35_user_achievements set user_id = p_target_user_id where user_id = v_source_user_id;

  delete from public.pv22_participants s using public.pv22_participants d
   where s.user_id = v_source_user_id and d.user_id = p_target_user_id
     and s.conversation_id = d.conversation_id;
  update public.pv22_participants set user_id = p_target_user_id where user_id = v_source_user_id;

  delete from public.pv22_dm_typing where user_id = v_source_user_id;

  delete from public.pv22_trusted_devices s using public.pv22_trusted_devices d
   where s.user_id = v_source_user_id and d.user_id = p_target_user_id
     and s.device_id = d.device_id;
  update public.pv22_trusted_devices set user_id = p_target_user_id where user_id = v_source_user_id;

  delete from public.pv246_login_events s using public.pv246_login_events d
   where s.user_id = v_source_user_id and d.user_id = p_target_user_id
     and s.session_id = d.session_id;
  update public.pv246_login_events set user_id = p_target_user_id where user_id = v_source_user_id;

  delete from public.pv246_presence s using public.pv246_presence d
   where s.user_id = v_source_user_id and d.user_id = p_target_user_id
     and s.session_id = d.session_id;
  update public.pv246_presence set user_id = p_target_user_id where user_id = v_source_user_id;

  delete from public.pv2633_daily_visits s using public.pv2633_daily_visits d
   where s.user_id = v_source_user_id and d.user_id = p_target_user_id
     and s.visit_day = d.visit_day;
  update public.pv2633_daily_visits set user_id = p_target_user_id where user_id = v_source_user_id;

  delete from public.pv29_saved_searches s using public.pv29_saved_searches d
   where s.user_id = v_source_user_id and d.user_id = p_target_user_id
     and s.label = d.label;
  update public.pv29_saved_searches set user_id = p_target_user_id where user_id = v_source_user_id;

  delete from public.pv22_welcome_sent where user_id = v_source_user_id
    and exists (select 1 from public.pv22_welcome_sent where user_id = p_target_user_id);
  update public.pv22_welcome_sent set user_id = p_target_user_id where user_id = v_source_user_id;

  -- Merge blocks and friend relationships while preventing self-relations and duplicates.
  delete from public.pv22_blocks
   where (blocker_id = v_source_user_id and blocked_id = p_target_user_id)
      or (blocker_id = p_target_user_id and blocked_id = v_source_user_id);
  delete from public.pv22_blocks s using public.pv22_blocks d
   where s.blocker_id = v_source_user_id and d.blocker_id = p_target_user_id
     and s.blocked_id = d.blocked_id;
  delete from public.pv22_blocks s using public.pv22_blocks d
   where s.blocked_id = v_source_user_id and d.blocked_id = p_target_user_id
     and s.blocker_id = d.blocker_id;
  update public.pv22_blocks set blocker_id = p_target_user_id where blocker_id = v_source_user_id;
  update public.pv22_blocks set blocked_id = p_target_user_id where blocked_id = v_source_user_id;

  delete from public.pv22_user_blocks
   where (blocker_id = v_source_user_id and blocked_id = p_target_user_id)
      or (blocker_id = p_target_user_id and blocked_id = v_source_user_id);
  delete from public.pv22_user_blocks s using public.pv22_user_blocks d
   where s.blocker_id = v_source_user_id and d.blocker_id = p_target_user_id
     and s.blocked_id = d.blocked_id;
  delete from public.pv22_user_blocks s using public.pv22_user_blocks d
   where s.blocked_id = v_source_user_id and d.blocked_id = p_target_user_id
     and s.blocker_id = d.blocker_id;
  update public.pv22_user_blocks set blocker_id = p_target_user_id where blocker_id = v_source_user_id;
  update public.pv22_user_blocks set blocked_id = p_target_user_id where blocked_id = v_source_user_id;

  delete from public.pv29_friend_requests
   where (sender_id = v_source_user_id and receiver_id = p_target_user_id)
      or (sender_id = p_target_user_id and receiver_id = v_source_user_id);
  delete from public.pv29_friend_requests s using public.pv29_friend_requests d
   where s.sender_id = v_source_user_id and d.sender_id = p_target_user_id
     and s.receiver_id = d.receiver_id;
  delete from public.pv29_friend_requests s using public.pv29_friend_requests d
   where s.receiver_id = v_source_user_id and d.receiver_id = p_target_user_id
     and s.sender_id = d.sender_id;
  update public.pv29_friend_requests set sender_id = p_target_user_id where sender_id = v_source_user_id;
  update public.pv29_friend_requests set receiver_id = p_target_user_id where receiver_id = v_source_user_id;

  -- Direct messages remain in their original conversations, now owned by the destination account.
  update public.pv22_dm_messages set sender_id = p_target_user_id where sender_id = v_source_user_id;
  update public.pv22_dm_messages set receiver_id = p_target_user_id where receiver_id = v_source_user_id;

  -- Transfer user-owned content, orders, moderation state and activity. Keep historical staff/actor columns intact.
  update public.pv21_notifications set user_id = p_target_user_id where user_id = v_source_user_id;
  update public.pv22_community_messages set user_id = p_target_user_id where user_id = v_source_user_id;
  update public.pv22_messages set user_id = p_target_user_id where user_id = v_source_user_id;
  update public.pv22_moderation_queue set user_id = p_target_user_id where user_id = v_source_user_id;
  update public.pv22_owner_security_alerts set user_id = p_target_user_id where user_id = v_source_user_id;
  update public.pv22_user_sanctions set user_id = p_target_user_id where user_id = v_source_user_id;
  update public.pv24_orders set user_id = p_target_user_id where user_id = v_source_user_id;
  update public.pv30_feedback set user_id = p_target_user_id where user_id = v_source_user_id;
  update public.pv33_abuse_events set user_id = p_target_user_id where user_id = v_source_user_id;
  update public.pv33_integrity_events set user_id = p_target_user_id where user_id = v_source_user_id;
  update public.pv_security_alert_events set target_user_id = p_target_user_id where target_user_id = v_source_user_id;
  update public.pv22_reports set reporter_id = p_target_user_id where reporter_id = v_source_user_id;
  update public.pv22_reports set target_user_id = p_target_user_id where target_user_id = v_source_user_id;
  update public.pv21_admin_audit set target_user_id = p_target_user_id where target_user_id = v_source_user_id;
  update public.pv22_admin_audit_log set target_user_id = p_target_user_id where target_user_id = v_source_user_id;
  update public.pv22_admin_logs set target_user_id = p_target_user_id where target_user_id = v_source_user_id;
  update public.games set created_by = p_target_user_id where created_by = v_source_user_id;
  update public.pv29_game_news set created_by = p_target_user_id where created_by = v_source_user_id;

  -- Preserve restrictive account controls if the source account had any.
  if exists (select 1 from public.pv22_account_controls where user_id = v_source_user_id) then
    if exists (select 1 from public.pv22_account_controls where user_id = p_target_user_id) then
      update public.pv22_account_controls dst
         set status = src.status,
             reason = coalesce(src.reason, dst.reason),
             changed_by = coalesce(dst.changed_by, src.changed_by),
             changed_at = greatest(dst.changed_at, src.changed_at),
             expires_at = case
               when dst.expires_at is null or src.expires_at is null then null
               else greatest(dst.expires_at, src.expires_at) end,
             updated_at = now()
        from public.pv22_account_controls src
       where dst.user_id = p_target_user_id and src.user_id = v_source_user_id
         and lower(src.status) not in ('active','ok','normal');
      delete from public.pv22_account_controls where user_id = v_source_user_id;
    else
      update public.pv22_account_controls set user_id = p_target_user_id where user_id = v_source_user_id;
    end if;
  end if;

  -- Keep the current owner's role and owner membership untouched. Do not promote from source.
  update public.pv31_telegram_ai_sessions set auth_user_id = p_target_user_id
   where telegram_user_id = p_telegram_user_id;

  update public.pv_telegram_auth_identities
     set auth_user_id = p_target_user_id, updated_at = now()
   where telegram_user_id = p_telegram_user_id and auth_user_id = v_source_user_id;

  insert into public.pv22_admin_audit_log(admin_id, action, target_user_id, target_type, reason, details)
  values (
    p_target_user_id, 'account_merge', p_target_user_id, 'account',
    'Telegram account merged into the current owner account',
    jsonb_build_object('source_user_id', v_source_user_id, 'telegram_user_id', p_telegram_user_id,
                       'owner_role_preserved', true, 'source_account_retained', true)
  );

  return jsonb_build_object(
    'ok', true,
    'merged', true,
    'source_user_id', v_source_user_id,
    'target_user_id', p_target_user_id,
    'owner_preserved', true,
    'source_account_retained', true
  );
end;
$$;

revoke all on function public.pv_merge_telegram_account(bigint, uuid) from public, anon, authenticated;
grant execute on function public.pv_merge_telegram_account(bigint, uuid) to service_role;
