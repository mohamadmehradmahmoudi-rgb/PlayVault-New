create or replace function public.pv22_guard_report_insert()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_uid uuid := auth.uid();
  v_target_user uuid;
  v_snapshot text;
  v_target_id text;
  v_recent_count integer;
begin
  if v_uid is null or new.reporter_id is distinct from v_uid then
    raise exception 'report_authentication_required' using errcode='42501';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('pv22_report:' || v_uid::text,0));
  new.reason := btrim(coalesce(new.reason,''));
  if char_length(new.reason) not between 5 and 500 then
    raise exception 'report_reason_must_be_5_to_500_chars' using errcode='22023';
  end if;
  v_target_id := btrim(coalesce(new.target_id,''));
  if new.target_type='community' then
    if v_target_id !~ '^[0-9]{1,18}$' then raise exception 'invalid_community_target' using errcode='22023'; end if;
    select m.user_id,coalesce(m.body,'') into v_target_user,v_snapshot
      from public.pv22_community_messages m where m.id=v_target_id::bigint;
    if not found then raise exception 'reported_community_message_not_found' using errcode='23503'; end if;
    v_target_id := v_target_id::bigint::text;
  elsif new.target_type='dm' then
    if v_target_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
      raise exception 'invalid_dm_target' using errcode='22023';
    end if;
    select m.sender_id,coalesce(m.content,m.body,'') into v_target_user,v_snapshot
      from public.pv22_dm_messages m
      join public.pv22_participants p on p.conversation_id=m.conversation_id
      where m.id=v_target_id::uuid and p.user_id=v_uid;
    if not found then raise exception 'reported_dm_not_found_or_not_participant' using errcode='42501'; end if;
    v_target_id := v_target_id::uuid::text;
  elsif new.target_type='user' then
    if v_target_id !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$' then
      raise exception 'invalid_user_target' using errcode='22023';
    end if;
    v_target_user := v_target_id::uuid;
    if v_target_user=v_uid or not exists(select 1 from auth.users u where u.id=v_target_user) then
      raise exception 'invalid_report_target_user' using errcode='22023';
    end if;
    select coalesce(p.display_name,'کاربر PlayVault') into v_snapshot
      from public.pv21_profiles p where p.user_id=v_target_user;
    v_snapshot := coalesce(v_snapshot,'کاربر PlayVault');
    v_target_id := v_target_user::text;
  else
    raise exception 'unsupported_report_target_type' using errcode='22023';
  end if;
  if v_target_user is null or v_target_user=v_uid then raise exception 'invalid_report_target_user' using errcode='22023'; end if;
  if exists(select 1 from public.pv22_reports r where r.reporter_id=v_uid and r.target_type=new.target_type and r.target_id=v_target_id and r.status='pending') then
    raise exception 'duplicate_pending_report' using errcode='23505';
  end if;
  select count(*)::integer into v_recent_count from public.pv22_reports r
    where r.reporter_id=v_uid and r.created_at>now()-interval '1 hour';
  if v_recent_count>=10 then raise exception 'report_rate_limit_exceeded' using errcode='54000'; end if;
  new.target_id:=v_target_id;
  new.target_user_id:=v_target_user;
  new.target_content_snapshot:=left(coalesce(v_snapshot,''),8000);
  new.created_at:=now();
  new.status:='pending';
  new.reviewed_at:=null;
  new.reviewed_by:=null;
  new.resolution:=null;
  new.moderator_note:=null;
  return new;
end;
$function$;
