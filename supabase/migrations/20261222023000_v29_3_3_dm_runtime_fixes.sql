-- PlayVault V29.3.3: Safe Mode RPC gates, DM replies/typing and scanned attachments.
-- Production-tested on project cjtfzplxfbyqhqtwwjlv; all test data used in verification was rolled back.
begin;

alter table public.pv22_dm_messages
  add column if not exists reply_to_message_id uuid
  references public.pv22_dm_messages(id) on delete set null;
create index if not exists pv22_dm_messages_reply_to_idx
  on public.pv22_dm_messages(reply_to_message_id) where reply_to_message_id is not null;

alter table private.pv_storage_scan_queue
  drop constraint if exists pv_storage_scan_queue_bucket_id_check;
alter table private.pv_storage_scan_queue
  add constraint pv_storage_scan_queue_bucket_id_check
  check (bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments'));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('pv-dm-attachments','pv-dm-attachments',false,10485760,
  array['image/jpeg','image/png','image/webp','image/gif','application/pdf','text/plain','application/zip','application/x-7z-compressed','application/vnd.rar']::text[])
on conflict(id) do update set public=false,file_size_limit=10485760,allowed_mime_types=excluded.allowed_mime_types;

CREATE OR REPLACE FUNCTION private.pv_emergency_access_allowed()
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
declare v_until timestamptz;
begin
  if auth.role() = 'service_role' then return true; end if;
  select safe_mode_until into v_until from private.pv_emergency_state where singleton=true;
  if v_until is null or v_until<=now() then return true; end if;
  return private.pv_emergency_is_owner(auth.uid());
end;
$function$;


CREATE OR REPLACE FUNCTION private.pv_enqueue_storage_scan()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'private'
AS $function$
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
$function$;


CREATE OR REPLACE FUNCTION private.pv_dm_typing_access(p_conversation_id uuid, p_user_id uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
declare v_other uuid;
begin
  if p_user_id is null or auth.uid() is distinct from p_user_id
     or not private.pv_emergency_access_allowed() then return false; end if;
  if not exists(select 1 from public.pv22_participants p
    where p.conversation_id=p_conversation_id and p.user_id=p_user_id) then return false; end if;
  select p.user_id into v_other from public.pv22_participants p
    where p.conversation_id=p_conversation_id and p.user_id<>p_user_id limit 1;
  if v_other is null then return false; end if;
  return not exists(select 1 from public.pv22_user_blocks b
    where (b.blocker_id=p_user_id and b.blocked_id=v_other)
       or (b.blocker_id=v_other and b.blocked_id=p_user_id))
    and not exists(select 1 from public.pv22_blocks b
    where (b.blocker_id=p_user_id and b.blocked_id=v_other)
       or (b.blocker_id=v_other and b.blocked_id=p_user_id));
end;
$function$;


CREATE OR REPLACE FUNCTION public.pv_log_safe_mode_delivery_result(p_actor_id uuid, p_event_key text, p_enabled boolean, p_telegram_sent boolean, p_admin_site_alert_sent boolean, p_alert_error text, p_alert_http_status integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'service_role_only' using errcode='42501';
  end if;
  if p_actor_id is null
     or coalesce(p_event_key,'') !~ '^[A-Za-z0-9._:-]{12,150}$'
     or length(coalesce(p_alert_error,''))>500
     or (p_alert_http_status is not null and p_alert_http_status not between 100 and 599) then
    raise exception 'invalid_safe_mode_delivery_result' using errcode='22023';
  end if;
  insert into private.pv_emergency_audit_log(actor_id,action,details)
  values(p_actor_id,'safe_mode_delivery_result',jsonb_build_object(
    'event_key',p_event_key,'enabled',p_enabled,'telegram_sent',p_telegram_sent,
    'admin_site_alert_sent',p_admin_site_alert_sent,'alert_error',nullif(p_alert_error,''),
    'alert_http_status',p_alert_http_status,'recorded_at',now()
  ));
  return true;
end;
$function$;


CREATE OR REPLACE FUNCTION public.pv_storage_scan_list_pending()
 RETURNS TABLE(id uuid, bucket_id text, object_name text, attempts integer)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'private'
AS $function$
  select q.id,q.bucket_id,q.object_name,q.attempts
  from private.pv_storage_scan_queue q
  where q.status in ('pending','error') and q.attempts<5
    and q.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments')
  order by q.created_at asc limit 50;
$function$;


CREATE OR REPLACE FUNCTION public.pv_storage_scan_record_result(p_id uuid, p_status text, p_sha256 text, p_detail text, p_attempts integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'private'
AS $function$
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
$function$;


CREATE OR REPLACE FUNCTION public.pv_dm_attachment_can_upload(p_receiver_id uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
  select auth.uid() is not null
     and p_receiver_id is not null
     and p_receiver_id <> auth.uid()
     and private.pv_emergency_access_allowed()
     and exists (select 1 from auth.users u where u.id=p_receiver_id)
     and not exists (
       select 1 from public.pv22_account_controls c
       where c.user_id=auth.uid()
         and c.status in ('deactivated','banned')
         and (c.expires_at is null or c.expires_at>now())
     )
     and not exists (
       select 1 from (
         select s.action,s.expires_at
         from public.pv22_user_sanctions s
         where s.user_id=auth.uid()
           and s.action in ('ban','unban','deactivate','reactivate')
         order by s.created_at desc,s.id desc limit 1
       ) latest
       where latest.action in ('ban','deactivate')
         and (latest.expires_at is null or latest.expires_at>now())
     )
     and not exists (
       select 1 from public.pv22_user_blocks b
       where (b.blocker_id=auth.uid() and b.blocked_id=p_receiver_id)
          or (b.blocker_id=p_receiver_id and b.blocked_id=auth.uid())
     )
     and not exists (
       select 1 from public.pv22_blocks b
       where (b.blocker_id=auth.uid() and b.blocked_id=p_receiver_id)
          or (b.blocker_id=p_receiver_id and b.blocked_id=auth.uid())
     );
$function$;


CREATE OR REPLACE FUNCTION public.pv_dm_attachment_is_clean(p_object_name text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'private'
AS $function$
  select auth.uid() is not null
     and private.pv_emergency_access_allowed()
     and (
       split_part(coalesce(p_object_name,''),'/',1)=auth.uid()::text
       or split_part(coalesce(p_object_name,''),'/',2)=auth.uid()::text
     )
     and exists (
       select 1 from private.pv_storage_scan_queue q
       where q.bucket_id='pv-dm-attachments'
         and q.object_name=p_object_name
         and q.status='clean'
     );
$function$;


CREATE OR REPLACE FUNCTION public.pv22_dm_unread_counts()
 RETURNS TABLE(other_user_id uuid, unread_count bigint)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public'
AS $function$
  select m.sender_id,count(*)::bigint
  from public.pv22_dm_messages m
  where auth.uid() is not null
    and private.pv_emergency_access_allowed()
    and m.receiver_id=auth.uid()
    and m.read_at is null
  group by m.sender_id;
$function$;


CREATE OR REPLACE FUNCTION public.pv22_public_user_badges(p_user_ids uuid[])
 RETURNS TABLE(user_id uuid, role text, plan text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
  select ids.user_id,
    case
      when exists(select 1 from public.pv22_owners o where o.user_id=ids.user_id) then 'owner'
      when exists(select 1 from public.pv22_admins a where a.user_id=ids.user_id) then 'admin'
      else 'user'
    end as role,
    case when exists(
      select 1 from public.pv21_subscriptions s
      where s.user_id=ids.user_id and s.plan='plus' and s.status='active'
        and (s.starts_at is null or s.starts_at<=now())
        and (s.ends_at is null or s.ends_at>now())
    ) then 'pro' else 'free' end as plan
  from (select distinct unnest(coalesce(p_user_ids,array[]::uuid[])) as user_id) ids
  where auth.uid() is not null and private.pv_emergency_access_allowed();
$function$;


CREATE OR REPLACE FUNCTION public.pv24_my_plan()
 RETURNS TABLE(plan_key text, starts_at timestamp with time zone, ends_at timestamp with time zone, active boolean)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
  SELECT 'y1'::text,now(),'infinity'::timestamptz,true
  WHERE auth.uid() IS NOT NULL AND private.pv_emergency_access_allowed() AND public.pv22_is_admin()
  UNION ALL
  SELECT COALESCE(s.plan,'free'),s.starts_at,s.ends_at,
         COALESCE(s.status='active' AND s.ends_at>now(),false)
  FROM (SELECT 1) seed
  LEFT JOIN public.pv21_subscriptions s ON s.user_id=auth.uid()
  WHERE auth.uid() IS NOT NULL AND private.pv_emergency_access_allowed() AND NOT public.pv22_is_admin();
$function$;


CREATE OR REPLACE FUNCTION public.pv2645_search_players(search_term text)
 RETURNS TABLE(user_id uuid, display_name text, avatar text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
  WITH term AS (
    SELECT LEFT(BTRIM(COALESCE(search_term,'')),64) AS q,
      REPLACE(REPLACE(REPLACE(LEFT(BTRIM(COALESCE(search_term,'')),64),'!','!!'),'%','!%'),'_','!_') AS escaped_q
  ), accounts AS (
    SELECT au.id AS account_id,
      COALESCE(NULLIF(BTRIM(vp.display_name),''),NULLIF(BTRIM(p.display_name),''),
        NULLIF(BTRIM(au.raw_user_meta_data->>'display_name'),''),
        NULLIF(BTRIM(au.raw_user_meta_data->>'username'),''),'Player') AS public_name,
      COALESCE(NULLIF(vp.avatar,''),'🎮') AS public_avatar,
      NULLIF(BTRIM(au.raw_user_meta_data->>'username'),'') AS public_username
    FROM auth.users au
    LEFT JOIN public.pv21_profiles vp ON vp.user_id=au.id
    LEFT JOIN public.profiles p ON p.id=au.id
  )
  SELECT a.account_id,a.public_name,a.public_avatar
  FROM accounts a CROSS JOIN term t
  WHERE auth.uid() IS NOT NULL
    AND private.pv_emergency_access_allowed()
    AND t.q<>''
    AND a.account_id<>auth.uid()
    AND (a.public_name ILIKE ('%'||t.escaped_q||'%') ESCAPE '!'
      OR COALESCE(a.public_username,'') ILIKE ('%'||t.escaped_q||'%') ESCAPE '!')
  ORDER BY CASE WHEN LOWER(a.public_name)=LOWER(t.q) THEN 0
                WHEN a.public_name ILIKE (t.escaped_q||'%') ESCAPE '!' THEN 1 ELSE 2 END,
           LOWER(a.public_name)
  LIMIT 5;
$function$;


CREATE OR REPLACE FUNCTION public.pv_ai_list_conversations(p_limit integer DEFAULT 30)
 RETURNS TABLE(id uuid, title text, updated_at timestamp with time zone, message_count bigint, last_message text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'auth', 'private'
AS $function$
  select c.id,c.title,c.updated_at,count(m.id) as message_count,
         (array_agg(m.content order by m.created_at desc,m.id desc))[1] as last_message
  from private.pv_ai_conversations c
  left join private.pv_ai_messages m on m.conversation_id=c.id and m.user_id=auth.uid()
  where auth.uid() is not null and private.pv_emergency_access_allowed() and c.user_id=auth.uid()
  group by c.id order by c.updated_at desc limit greatest(1,least(coalesce(p_limit,30),50));
$function$;


CREATE OR REPLACE FUNCTION public.pv_ai_list_knowledge_for_embedding(p_limit integer DEFAULT 50)
 RETURNS TABLE(id bigint, title text, content text)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'auth', 'public'
AS $function$
  select k.id,k.title,k.content from public.pv_ai_knowledge k
  where auth.uid() is not null and private.pv_emergency_access_allowed()
    and public.pv_sensitive_stepup_valid() and public.pv22_is_admin()
    and k.embedding is null
  order by k.updated_at desc limit greatest(1,least(coalesce(p_limit,50),100));
$function$;


CREATE OR REPLACE FUNCTION public.pv_ai_search_knowledge(p_query text, p_limit integer DEFAULT 5)
 RETURNS TABLE(title text, content text, rank real)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'auth'
AS $function$
  WITH tokens AS (
    SELECT string_agg(quote_literal(token),' | ') AS query_text
    FROM (
      SELECT DISTINCT regexp_replace(lower(btrim(t)),'[[:punct:]]','','g') AS token
      FROM regexp_split_to_table(left(coalesce(p_query,''),300),'[[:space:]]+') AS t
    ) x
    WHERE length(token)>=3
      AND token NOT IN ('و','به','از','در','برای','با','که','را','این','آن','یک','چیست','چطور','چگونه','the','and','for','with','what','how')
  ), q AS (
    SELECT CASE WHEN query_text IS NULL OR query_text=''
      THEN plainto_tsquery('simple','playvault') ELSE to_tsquery('simple',query_text) END AS tsq
    FROM tokens
  )
  SELECT k.title,k.content,ts_rank_cd(k.search_vector,q.tsq) AS rank
  FROM public.pv_ai_knowledge k CROSS JOIN q
  WHERE auth.uid() IS NOT NULL AND private.pv_emergency_access_allowed()
    AND nullif(btrim(coalesce(p_query,'')),'') IS NOT NULL
    AND (k.search_vector@@q.tsq OR (length(btrim(coalesce(p_query,'')))>=4
      AND k.content ILIKE '%'||left(btrim(p_query),80)||'%'))
  ORDER BY rank DESC,k.updated_at DESC
  LIMIT greatest(1,least(coalesce(p_limit,5),6));
$function$;


CREATE OR REPLACE FUNCTION public.pv_ai_search_knowledge_vector(p_embedding vector, p_limit integer DEFAULT 5)
 RETURNS TABLE(title text, content text, similarity real)
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'auth', 'public', 'extensions'
AS $function$
  select k.title,k.content,(1-(k.embedding<=>p_embedding))::real as similarity
  from public.pv_ai_knowledge k
  where auth.uid() is not null and private.pv_emergency_access_allowed() and k.embedding is not null
  order by k.embedding<=>p_embedding
  limit greatest(1,least(coalesce(p_limit,5),6));
$function$;


CREATE OR REPLACE FUNCTION public.pv2647_get_dm_conversation_id(p_other_user_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
declare v_user uuid:=auth.uid(); v_id uuid;
begin
  if v_user is null or p_other_user_id is null or p_other_user_id=v_user then
    raise exception 'invalid_conversation' using errcode='42501';
  end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if exists(select 1 from public.pv22_user_blocks b
    where (b.blocker_id=v_user and b.blocked_id=p_other_user_id)
       or (b.blocker_id=p_other_user_id and b.blocked_id=v_user))
    or exists(select 1 from public.pv22_blocks b
    where (b.blocker_id=v_user and b.blocked_id=p_other_user_id)
       or (b.blocker_id=p_other_user_id and b.blocked_id=v_user)) then return null; end if;
  select c.id into v_id from public.pv22_conversations c
  where exists(select 1 from public.pv22_participants p where p.conversation_id=c.id and p.user_id=v_user)
    and exists(select 1 from public.pv22_participants p where p.conversation_id=c.id and p.user_id=p_other_user_id)
    and (select count(*) from public.pv22_participants p where p.conversation_id=c.id)=2
  order by c.created_at asc,c.id asc limit 1;
  return v_id;
end;
$function$;


CREATE OR REPLACE FUNCTION public.pv2647_set_dm_typing(p_conversation_id uuid, p_is_typing boolean)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_dm_typing_access(p_conversation_id,v_user) then
    raise exception 'typing_not_allowed' using errcode='42501';
  end if;
  if p_is_typing then
    insert into public.pv22_dm_typing(conversation_id,user_id,updated_at)
    values(p_conversation_id,v_user,now())
    on conflict(conversation_id,user_id) do update set updated_at=excluded.updated_at;
  else
    delete from public.pv22_dm_typing where conversation_id=p_conversation_id and user_id=v_user;
  end if;
  return true;
end;
$function$;


CREATE OR REPLACE FUNCTION public.pv2647_dm_typing_status(p_conversation_id uuid)
 RETURNS TABLE(user_id uuid, display_name text)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_dm_typing_access(p_conversation_id,v_user) then
    raise exception 'typing_not_allowed' using errcode='42501';
  end if;
  return query
  select t.user_id,coalesce(p.display_name,'بازیکن')
  from public.pv22_dm_typing t
  left join public.pv21_profiles p on p.user_id=t.user_id
  where t.conversation_id=p_conversation_id and t.user_id<>v_user
    and t.updated_at>now()-interval '8 seconds';
end;
$function$;


CREATE OR REPLACE FUNCTION public.pv2647_send_dm_v2(p_receiver_id uuid, p_message text, p_attachments jsonb DEFAULT '[]'::jsonb, p_reply_to_message_id uuid DEFAULT NULL::uuid)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'storage', 'private'
AS $function$
declare
  v_sender uuid:=auth.uid(); v_item jsonb; v_path text; v_count integer:=0;
  v_ok boolean; v_new_id uuid; v_conversation_id uuid; v_reply_conversation_id uuid;
begin
  if v_sender is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if p_attachments is null or jsonb_typeof(p_attachments)<>'array' then raise exception 'invalid_attachments' using errcode='22023'; end if;
  if jsonb_array_length(p_attachments)>5 then raise exception 'maximum_5_attachments' using errcode='22023'; end if;
  for v_item in select value from jsonb_array_elements(p_attachments) loop
    v_path:=v_item->>'path';
    if v_path is null or split_part(v_path,'/',1)<>v_sender::text
       or split_part(v_path,'/',2)<>p_receiver_id::text or length(v_path)>500
       or coalesce((v_item->>'size')::bigint,0)>10485760
       or coalesce(v_item->>'mime','') not in (
         'image/jpeg','image/png','image/webp','image/gif','application/pdf',
         'text/plain','application/zip','application/x-7z-compressed','application/vnd.rar'
       ) then raise exception 'invalid_attachment_metadata' using errcode='22023'; end if;
    select exists(select 1 from storage.objects o where o.bucket_id='pv-dm-attachments' and o.name=v_path) into v_ok;
    if not v_ok then raise exception 'attachment_upload_not_found' using errcode='22023'; end if;
    v_count:=v_count+1;
  end loop;
  if p_reply_to_message_id is not null then
    select m.conversation_id into v_reply_conversation_id from public.pv22_dm_messages m
    where m.id=p_reply_to_message_id
      and ((m.sender_id=v_sender and m.receiver_id=p_receiver_id)
        or (m.sender_id=p_receiver_id and m.receiver_id=v_sender));
    if not found then raise exception 'reply_target_not_in_conversation' using errcode='42501'; end if;
  end if;
  perform public.pv2647_send_dm(p_receiver_id,
    coalesce(nullif(btrim(p_message),''),case when v_count>0 then '📎 پیوست' else '' end));
  select m.id,m.conversation_id into v_new_id,v_conversation_id from public.pv22_dm_messages m
  where m.sender_id=v_sender and m.receiver_id=p_receiver_id
  order by m.created_at desc,m.id desc limit 1;
  if v_new_id is null then raise exception 'message_insert_failed'; end if;
  if p_reply_to_message_id is not null and v_reply_conversation_id is distinct from v_conversation_id then
    raise exception 'reply_target_not_in_active_conversation' using errcode='42501';
  end if;
  update public.pv22_dm_messages
    set attachments=case when v_count>0 then p_attachments else attachments end,
        reply_to_message_id=p_reply_to_message_id
  where id=v_new_id;
  return true;
end;
$function$;


revoke all on function public.pv_log_safe_mode_delivery_result(uuid,text,boolean,boolean,boolean,text,integer) from public,anon,authenticated;
grant execute on function public.pv_log_safe_mode_delivery_result(uuid,text,boolean,boolean,boolean,text,integer) to service_role;
revoke all on function public.pv_storage_scan_list_pending() from public,anon,authenticated;
revoke all on function public.pv_storage_scan_record_result(uuid,text,text,text,integer) from public,anon,authenticated;
grant execute on function public.pv_storage_scan_list_pending() to service_role;
grant execute on function public.pv_storage_scan_record_result(uuid,text,text,text,integer) to service_role;

revoke all on function private.pv_dm_typing_access(uuid,uuid) from public,anon;
grant execute on function private.pv_dm_typing_access(uuid,uuid) to authenticated;
revoke all on function public.pv2647_get_dm_conversation_id(uuid) from public,anon;
grant execute on function public.pv2647_get_dm_conversation_id(uuid) to authenticated;
revoke all on function public.pv2647_set_dm_typing(uuid,boolean) from public,anon;
grant execute on function public.pv2647_set_dm_typing(uuid,boolean) to authenticated;
revoke all on function public.pv2647_dm_typing_status(uuid) from public,anon;
grant execute on function public.pv2647_dm_typing_status(uuid) to authenticated;
revoke all on function public.pv2647_send_dm_v2(uuid,text,jsonb,uuid) from public,anon;
grant execute on function public.pv2647_send_dm_v2(uuid,text,jsonb,uuid) to authenticated;

create table if not exists public.pv22_dm_typing (
  conversation_id uuid not null references public.pv22_conversations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  updated_at timestamptz not null default now(),
  primary key(conversation_id,user_id)
);
alter table public.pv22_dm_typing enable row level security;
revoke all on public.pv22_dm_typing from anon,authenticated;
grant select on public.pv22_dm_typing to authenticated;
drop policy if exists pv22_dm_typing_select_participants on public.pv22_dm_typing;
create policy pv22_dm_typing_select_participants on public.pv22_dm_typing
for select to authenticated using (private.pv_dm_typing_access(conversation_id,auth.uid()));
create index if not exists pv22_dm_typing_updated_at_idx on public.pv22_dm_typing(updated_at);

drop policy if exists pv_dm_attachments_insert on storage.objects;
create policy pv_dm_attachments_insert on storage.objects
for insert to authenticated
with check (
  bucket_id='pv-dm-attachments'
  and (storage.foldername(name))[1]=auth.uid()::text
  and (storage.foldername(name))[2] is not null
  and public.pv_dm_attachment_can_upload((storage.foldername(name))[2]::uuid)
);
drop policy if exists pv_dm_attachments_delete_own on storage.objects;
create policy pv_dm_attachments_delete_own on storage.objects
for delete to authenticated
using (
  bucket_id='pv-dm-attachments'
  and (storage.foldername(name))[1]=auth.uid()::text
  and not exists(select 1 from public.pv22_dm_messages m where m.attachments @> jsonb_build_array(jsonb_build_object('path',objects.name)))
);
drop policy if exists pv_dm_attachments_read on storage.objects;
create policy pv_dm_attachments_read on storage.objects
for select to authenticated
using (
  bucket_id='pv-dm-attachments'
  and (((storage.foldername(name))[1]=auth.uid()::text) or ((storage.foldername(name))[2]=auth.uid()::text))
  and exists (
    select 1 from public.pv22_dm_messages m
    where m.attachments @> jsonb_build_array(jsonb_build_object('path',objects.name))
      and (
        (m.sender_id=auth.uid() and m.receiver_id=(storage.foldername(objects.name))[2]::uuid)
        or (m.receiver_id=auth.uid() and m.sender_id=(storage.foldername(objects.name))[1]::uuid)
      )
  )
  and public.pv_dm_attachment_is_clean(name)
);

drop trigger if exists pv_storage_scan_queue_after_insert on storage.objects;
create trigger pv_storage_scan_queue_after_insert
after insert or update of bucket_id,name,metadata,user_metadata,version on storage.objects
for each row
when (new.bucket_id in ('pv-game-files','pv24-payment-proofs','pv-dm-attachments'))
execute function private.pv_enqueue_storage_scan();

do $$
begin
  if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='pv22_dm_typing') then
    alter publication supabase_realtime add table public.pv22_dm_typing;
  end if;
end $$;

-- Add a server-side Safe Mode gate to every remaining client-callable SECURITY DEFINER PL/pgSQL RPC.
do $$
declare r record; v_def text; v_new text; v_count integer:=0;
begin
  for r in
    select p.oid,p.proname
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace join pg_language l on l.oid=p.prolang
    where n.nspname='public' and p.prosecdef and l.lanname='plpgsql'
      and (has_function_privilege('anon',p.oid,'EXECUTE') or has_function_privilege('authenticated',p.oid,'EXECUTE'))
      and p.proname not in ('pv22_is_owner','pv22_my_role','pv_sensitive_stepup_valid')
      and p.prosrc not ilike '%pv_emergency_access_allowed%'
      and p.prosrc not ilike '%pv_emergency_is_owner%'
  loop
    v_def:=pg_get_functiondef(r.oid);
    v_new:=regexp_replace(v_def, E'(\nBEGIN\n)',
      E'\nBEGIN\n  IF NOT private.pv_emergency_access_allowed() THEN RAISE EXCEPTION ''safe_mode_active'' USING ERRCODE = ''42501''; END IF;\n','i');
    if v_new=v_def then raise exception 'Could not add Safe Mode guard to %',r.proname; end if;
    execute v_new;
    v_count:=v_count+1;
  end loop;
  raise notice 'Safe Mode guards added to % RPCs',v_count;
end $$;

CREATE OR REPLACE FUNCTION public.pv2647_dm_pair_status(p_other_user_id uuid)
 RETURNS TABLE(blocked_by_me boolean, blocked_me boolean)
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if p_other_user_id is null or p_other_user_id=v_user then raise exception 'invalid_user_pair' using errcode='22023'; end if;
  return query
  select
    exists(select 1 from public.pv22_user_blocks b where b.blocker_id=v_user and b.blocked_id=p_other_user_id)
      or exists(select 1 from public.pv22_blocks b where b.blocker_id=v_user and b.blocked_id=p_other_user_id),
    exists(select 1 from public.pv22_user_blocks b where b.blocker_id=p_other_user_id and b.blocked_id=v_user)
      or exists(select 1 from public.pv22_blocks b where b.blocker_id=p_other_user_id and b.blocked_id=v_user);
end;
$function$;


CREATE OR REPLACE FUNCTION public.pv2647_toggle_dm_block(p_other_user_id uuid, p_block boolean)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog', 'public', 'private'
AS $function$
declare v_user uuid:=auth.uid();
begin
  if v_user is null then raise exception 'authentication_required' using errcode='28000'; end if;
  if not private.pv_emergency_access_allowed() then raise exception 'safe_mode_active' using errcode='42501'; end if;
  if p_other_user_id is null or p_other_user_id=v_user then raise exception 'invalid_user_pair' using errcode='22023'; end if;
  if not exists(select 1 from auth.users u where u.id=p_other_user_id) then raise exception 'user_not_found' using errcode='22023'; end if;
  if p_block then
    insert into public.pv22_user_blocks(blocker_id,blocked_id)
    values(v_user,p_other_user_id)
    on conflict(blocker_id,blocked_id) do nothing;
  else
    delete from public.pv22_user_blocks where blocker_id=v_user and blocked_id=p_other_user_id;
    delete from public.pv22_blocks where blocker_id=v_user and blocked_id=p_other_user_id;
  end if;
  return true;
end;
$function$;

revoke all on function public.pv2647_dm_pair_status(uuid) from public,anon;
grant execute on function public.pv2647_dm_pair_status(uuid) to authenticated;
revoke all on function public.pv2647_toggle_dm_block(uuid,boolean) from public,anon;
grant execute on function public.pv2647_toggle_dm_block(uuid,boolean) to authenticated;

-- Lock every public table granted to anon/authenticated during Safe Mode.
-- Keep the public status row readable so the Safe Mode page can discover the lock.
do $$
declare r record;v_count integer:=0;
begin
 for r in
  select c.oid,n.nspname,c.relname
  from pg_class c join pg_namespace n on n.oid=c.relnamespace
  where n.nspname='public' and c.relkind in ('r','p') and c.relrowsecurity
    and c.relname<>'pv_emergency_public_status_state'
    and (
      has_table_privilege('anon',c.oid,'SELECT') or has_table_privilege('authenticated',c.oid,'SELECT')
      or has_table_privilege('anon',c.oid,'INSERT') or has_table_privilege('authenticated',c.oid,'INSERT')
      or has_table_privilege('anon',c.oid,'UPDATE') or has_table_privilege('authenticated',c.oid,'UPDATE')
      or has_table_privilege('anon',c.oid,'DELETE') or has_table_privilege('authenticated',c.oid,'DELETE')
    )
 loop
  execute format('drop policy if exists pv_emergency_global_lock on %I.%I',r.nspname,r.relname);
  execute format('create policy pv_emergency_global_lock on %I.%I as restrictive for all to anon, authenticated using (private.pv_emergency_access_allowed()) with check (private.pv_emergency_access_allowed())',r.nspname,r.relname);
  v_count:=v_count+1;
 end loop;
 raise notice 'Installed global Safe Mode RLS gate on % public tables',v_count;
end $$;

commit;
