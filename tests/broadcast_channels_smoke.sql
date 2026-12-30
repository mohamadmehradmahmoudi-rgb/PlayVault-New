\set ON_ERROR_STOP on

-- Test-only SECURITY DEFINER probes: production tables remain inaccessible directly to API roles.
CREATE OR REPLACE FUNCTION public.pv_test_channel_audit_count(p_channel uuid)
RETURNS bigint LANGUAGE sql STABLE SECURITY DEFINER SET search_path=''
AS $pvtest$ SELECT count(*) FROM public.pv_channel_audit_log WHERE channel_id=p_channel $pvtest$;
CREATE OR REPLACE FUNCTION public.pv_test_scheduled_exists(p_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=''
AS $pvtest$ SELECT EXISTS(SELECT 1 FROM public.pv_channel_scheduled_posts WHERE id=p_id AND status='scheduled') $pvtest$;
CREATE OR REPLACE FUNCTION public.pv_test_group_role(p_group uuid,p_user uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=''
AS $pvtest$ SELECT role FROM public.pv_group_members WHERE group_id=p_group AND user_id=p_user $pvtest$;
CREATE OR REPLACE FUNCTION public.pv_test_insert_unscanned_media(p_channel uuid,p_post uuid,p_user uuid,p_path text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=''
AS $pvtest$
BEGIN
 INSERT INTO storage.objects(bucket_id,name) VALUES('pv-channel-media',p_path);
 INSERT INTO public.pv_channel_media(channel_id,post_id,uploaded_by,object_path,mime_type,byte_size)
 VALUES(p_channel,p_post,p_user,p_path,'image/png',100);
END;
$pvtest$;
CREATE OR REPLACE FUNCTION public.pv_test_storage_clean(p_path text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=''
AS $pvtest$ SELECT private.pv_storage_object_is_clean('pv-channel-media',p_path) $pvtest$;
REVOKE ALL ON FUNCTION public.pv_test_channel_audit_count(uuid),public.pv_test_scheduled_exists(uuid),
 public.pv_test_group_role(uuid,uuid),public.pv_test_insert_unscanned_media(uuid,uuid,uuid,text),
 public.pv_test_storage_clean(text) FROM public,anon;
GRANT EXECUTE ON FUNCTION public.pv_test_channel_audit_count(uuid),public.pv_test_scheduled_exists(uuid),
 public.pv_test_group_role(uuid,uuid),public.pv_test_insert_unscanned_media(uuid,uuid,uuid,text),
 public.pv_test_storage_clean(text) TO authenticated;
SET ROLE authenticated;
DO $$
DECLARE v_channel uuid; v_post uuid; v_admin uuid:='33333333-3333-4333-8333-333333333333'; v_private uuid; v_invite text; v_private_post uuid; v_notify_post uuid; v_poll uuid; v_report uuid; v_group uuid; v_group_invite text; v_message uuid; v_scheduled uuid; v_media_path text;
BEGIN
 IF has_table_privilege('authenticated','public.pv_channel_post_views','SELECT')
   OR has_table_privilege('authenticated','public.pv_channel_polls','SELECT')
   OR has_table_privilege('authenticated','public.pv_channel_poll_votes','SELECT')
   OR has_table_privilege('authenticated','public.pv_channel_reports','SELECT')
   OR has_table_privilege('authenticated','public.pv_channel_audit_log','SELECT') THEN
   RAISE EXCEPTION 'internal channel tables must not be directly readable by authenticated';
 END IF;
 IF has_table_privilege('anon','public.pv_channel_post_views','SELECT')
   OR has_table_privilege('anon','public.pv_channel_polls','SELECT')
   OR has_table_privilege('anon','public.pv_channel_poll_votes','SELECT')
   OR has_table_privilege('anon','public.pv_channel_reports','SELECT')
   OR has_table_privilege('anon','public.pv_channel_audit_log','SELECT') THEN
   RAISE EXCEPTION 'internal channel tables must not be directly readable by anon';
 END IF;
 IF has_function_privilege('anon','public.pv_channel_record_view(uuid)','EXECUTE')
   OR has_function_privilege('anon','public.pv_channel_pin_post(uuid,uuid)','EXECUTE')
   OR has_function_privilege('anon','public.pv_channel_edit_post(uuid,text)','EXECUTE')
   OR has_function_privilege('anon','public.pv_channel_set_notifications(uuid,boolean)','EXECUTE')
   OR has_function_privilege('anon','public.pv_channel_create_poll(uuid,text,jsonb,timestamp with time zone)','EXECUTE')
   OR has_function_privilege('anon','public.pv_channel_vote_poll(uuid,smallint)','EXECUTE')
   OR has_function_privilege('anon','public.pv_channel_report_post(uuid,text)','EXECUTE')
   OR has_function_privilege('anon','public.pv_channel_review_report(uuid,text)','EXECUTE')
   OR has_function_privilege('anon','public.pv_channel_poll_results(uuid)','EXECUTE')
   OR has_function_privilege('anon','public.pv_channel_record_views(uuid,uuid[])','EXECUTE')
   OR has_function_privilege('anon','public.pv_channel_post_stats(uuid)','EXECUTE') THEN
   RAISE EXCEPTION 'anonymous role must not execute channel security-definer RPCs';
 END IF;
 IF NOT has_function_privilege('authenticated','public.pv_channel_record_view(uuid)','EXECUTE')
   OR NOT has_function_privilege('authenticated','public.pv_channel_pin_post(uuid,uuid)','EXECUTE')
   OR NOT has_function_privilege('authenticated','public.pv_channel_edit_post(uuid,text)','EXECUTE')
   OR NOT has_function_privilege('authenticated','public.pv_channel_set_notifications(uuid,boolean)','EXECUTE')
   OR NOT has_function_privilege('authenticated','public.pv_channel_create_poll(uuid,text,jsonb,timestamp with time zone)','EXECUTE')
   OR NOT has_function_privilege('authenticated','public.pv_channel_vote_poll(uuid,smallint)','EXECUTE')
   OR NOT has_function_privilege('authenticated','public.pv_channel_report_post(uuid,text)','EXECUTE')
   OR NOT has_function_privilege('authenticated','public.pv_channel_review_report(uuid,text)','EXECUTE')
   OR NOT has_function_privilege('authenticated','public.pv_channel_poll_results(uuid)','EXECUTE')
   OR NOT has_function_privilege('authenticated','public.pv_channel_record_views(uuid,uuid[])','EXECUTE')
   OR NOT has_function_privilege('authenticated','public.pv_channel_post_stats(uuid)','EXECUTE') THEN
   RAISE EXCEPTION 'authenticated role must retain required channel RPC access';
 END IF;
 PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
 v_channel:=public.pv_channel_create('کانال آزمایشی','تست مجوزهای کانال',true,true);
 v_post:=public.pv_channel_publish(v_channel,'پست مالک');
 IF v_post IS NULL THEN RAISE EXCEPTION 'owner publish returned null'; END IF;
 PERFORM public.pv_channel_set_admin(v_channel,v_admin,true);
 PERFORM set_config('request.jwt.claim.sub',v_admin::text,false);
 IF public.pv_channel_publish(v_channel,'پست مدیر') IS NULL THEN RAISE EXCEPTION 'channel admin publish failed'; END IF;
 PERFORM set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
 PERFORM public.pv_channel_toggle_subscription(v_channel,true);
 PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
 v_notify_post:=public.pv_channel_publish(v_channel,'پست آزمایشی برای اعلان دنبال‌کنندگان');
 PERFORM set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
 IF NOT EXISTS(SELECT 1 FROM public.pv21_notifications WHERE user_id=auth.uid() AND idempotency_key LIKE 'channel:%') THEN RAISE EXCEPTION 'channel follower notification was not created'; END IF;
 BEGIN
  PERFORM public.pv_channel_publish(v_channel,'پست غیرمجاز');
  RAISE EXCEPTION 'FAIL: follower was able to publish';
 EXCEPTION WHEN raise_exception THEN
  IF SQLERRM NOT LIKE 'فقط مالک یا مدیر کانال اجازه انتشار پست دارد%' THEN RAISE; END IF;
 END;
 PERFORM public.pv_channel_toggle_reaction(v_post,'👍');
 PERFORM public.pv_channel_add_comment(v_post,'نظر دنبال‌کننده');
 PERFORM public.pv_channel_set_notifications(v_channel,false);
 IF public.pv_channel_get_notifications(v_channel) IS DISTINCT FROM false THEN RAISE EXCEPTION 'notification preference did not persist'; END IF;
 IF public.pv_channel_record_view(v_post)<1 THEN RAISE EXCEPTION 'view counter did not record subscriber view'; END IF;
 PERFORM public.pv_channel_record_views(v_channel,ARRAY[v_post]);
 PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
 PERFORM public.pv_channel_pin_post(v_channel,v_post);
 PERFORM public.pv_channel_edit_post(v_post,'پست ویرایش‌شده توسط مالک');
 v_poll:=public.pv_channel_create_poll(v_channel,'کدام بازی؟','["Minecraft","Sonic"]'::jsonb,null);
 PERFORM set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
 PERFORM public.pv_channel_vote_poll(v_poll,1::smallint);
 IF (public.pv_channel_poll_results(v_poll)->>'total')::integer<>1 THEN RAISE EXCEPTION 'active subscriber could not read poll results'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.pv_channel_post_stats(v_channel) WHERE post_id=v_post) THEN RAISE EXCEPTION 'active subscriber could not read post stats'; END IF;
 v_report:=public.pv_channel_report_post(v_post,'گزارش آزمایشی برای بررسی');
 PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
 PERFORM public.pv_channel_review_report(v_report,'resolved');
 IF (SELECT pinned_post_id FROM public.pv_channels WHERE id=v_channel) IS DISTINCT FROM v_post THEN RAISE EXCEPTION 'pinning failed'; END IF;
 IF (SELECT edited_at IS NULL FROM public.pv_channel_posts WHERE id=v_post) THEN RAISE EXCEPTION 'post edit timestamp missing'; END IF;
 IF public.pv_test_channel_audit_count(v_channel)<3 THEN RAISE EXCEPTION 'audit trail incomplete'; END IF;
 PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
 PERFORM public.pv_channel_update_settings(v_channel,false,false);
 PERFORM set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
 BEGIN
  PERFORM public.pv_channel_add_comment(v_post,'نظر غیرفعال');
  RAISE EXCEPTION 'FAIL: comments disabled but insert succeeded';
 EXCEPTION WHEN raise_exception THEN
  IF SQLERRM NOT LIKE 'نظر دادن برای این کانال فعال نیست%' THEN RAISE; END IF;
 END;
 BEGIN
  PERFORM public.pv_channel_toggle_reaction(v_post,'🔥');
  RAISE EXCEPTION 'FAIL: reactions disabled but insert succeeded';
 EXCEPTION WHEN raise_exception THEN
  IF SQLERRM NOT LIKE 'واکنش برای این پست فعال نیست%' THEN RAISE; END IF;
 END;
 PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
 PERFORM public.pv_channel_set_admin(v_channel,v_admin,false);
 PERFORM set_config('request.jwt.claim.sub',v_admin::text,false);
 BEGIN
  PERFORM public.pv_channel_publish(v_channel,'مدیر عزل‌شده');
  RAISE EXCEPTION 'FAIL: revoked admin was able to publish';
 EXCEPTION WHEN raise_exception THEN
  IF SQLERRM NOT LIKE 'فقط مالک یا مدیر کانال اجازه انتشار پست دارد%' THEN RAISE; END IF;
 END;
 BEGIN
  EXECUTE format('INSERT INTO public.pv_channel_posts(channel_id,author_id,body) VALUES (%L,%L,%L)',v_channel,'22222222-2222-4222-8222-222222222222','direct insert');
  RAISE EXCEPTION 'FAIL: direct table insert succeeded';
 EXCEPTION WHEN insufficient_privilege THEN NULL;
 END;

 -- Private channel invitations and scheduled publishing.
 PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
 PERFORM public.pv_channel_update_profile(v_channel,'games','private',null,null);
 IF (SELECT visibility FROM public.pv_channels WHERE id=v_channel)<>'private' THEN RAISE EXCEPTION 'private channel setting failed'; END IF;
   v_private:=public.pv_channel_create('کانال خصوصی','دعوت‌نامه امن',true,true);
  PERFORM public.pv_channel_update_profile(v_private,'games','private',null,null);
  v_private_post:=public.pv_channel_publish(v_private,'پست خصوصی آزمایشی');
  PERFORM set_config('request.jwt.claim.sub','33333333-3333-4333-8333-333333333333',false);
  BEGIN
   PERFORM public.pv_channel_report_post(v_private_post,'گزارش از غیرعضو');
   RAISE EXCEPTION 'FAIL: non-member reported a private channel post';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
  v_invite:=public.pv_channel_create_invite(v_private,now()+interval '1 day',3);
  PERFORM set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
  IF public.pv_channel_join_invite(v_invite) IS DISTINCT FROM v_private THEN RAISE EXCEPTION 'private channel invite failed'; END IF;
  PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
  v_scheduled:=public.pv_channel_schedule_post(v_private,'پست زمان‌بندی‌شده',now()+interval '1 hour');
  IF NOT public.pv_test_scheduled_exists(v_scheduled) THEN RAISE EXCEPTION 'scheduled post was not queued'; END IF;
  IF NOT EXISTS(SELECT 1 FROM public.pv_channel_list_reports(v_channel,'resolved')) THEN RAISE EXCEPTION 'channel report list returned no open report'; END IF;
  IF public.pv_channel_verify(v_private,true) IS DISTINCT FROM true THEN RAISE EXCEPTION 'channel verification failed'; END IF;
  v_group:=public.pv_group_create('گروه خصوصی آزمایشی','گفت‌وگوی مستقل','private');
  v_group_invite:=public.pv_group_create_invite(v_group,now()+interval '1 day',5);
  PERFORM set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
  IF public.pv_group_join_invite(v_group_invite) IS DISTINCT FROM v_group THEN RAISE EXCEPTION 'private group invite failed'; END IF;
  v_message:=public.pv_group_send_message(v_group,'سلام گروه');
  IF NOT EXISTS(SELECT 1 FROM public.pv_group_messages_page(v_group,null,null,20) WHERE id=v_message) THEN RAISE EXCEPTION 'group message paging failed'; END IF;
  PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
  PERFORM public.pv_group_set_member_role(v_group,'22222222-2222-4222-8222-222222222222','admin');
  IF public.pv_test_group_role(v_group,'22222222-2222-4222-8222-222222222222') IS DISTINCT FROM 'admin' THEN RAISE EXCEPTION 'group admin role failed'; END IF;
  v_media_path:=v_channel::text||'/'||'11111111-1111-4111-8111-111111111111'||'/test.png';
  PERFORM public.pv_test_insert_unscanned_media(v_channel,v_post,auth.uid(),v_media_path);
  IF public.pv_test_storage_clean(v_media_path) THEN RAISE EXCEPTION 'unscanned channel media was readable'; END IF;
 INSERT INTO public.pv_channel_test_context(channel_id,post_id,admin_id,poll_id,report_id) VALUES(v_channel,v_post,v_admin,v_poll,v_report);
END $$;
RESET ROLE;

UPDATE public.pv22_account_controls SET status='suspended' WHERE user_id='22222222-2222-4222-8222-222222222222';
SET ROLE authenticated;
DO $$
DECLARE v_channel uuid; v_visible integer; v_poll uuid;
BEGIN
 SELECT channel_id,poll_id INTO v_channel,v_poll FROM public.pv_channel_test_context LIMIT 1;
 PERFORM set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
 SELECT count(*) INTO v_visible FROM public.pv_channel_posts;
 IF v_visible<>0 THEN RAISE EXCEPTION 'suspended account can still read channel posts'; END IF;
 BEGIN
  PERFORM public.pv_channel_poll_results(v_poll);
  RAISE EXCEPTION 'FAIL: suspended account read poll results';
 EXCEPTION WHEN insufficient_privilege THEN
  IF SQLERRM NOT LIKE 'حساب مجاز نیست%' THEN RAISE; END IF;
 END;
 BEGIN
  PERFORM * FROM public.pv_channel_post_stats(v_channel);
  RAISE EXCEPTION 'FAIL: suspended account read channel post stats';
 EXCEPTION WHEN insufficient_privilege THEN
  IF SQLERRM NOT LIKE 'حساب مجاز نیست%' THEN RAISE; END IF;
 END;
 BEGIN
  PERFORM public.pv_channel_toggle_subscription(v_channel,false);
  RAISE EXCEPTION 'FAIL: suspended account was allowed to mutate channel state';
 EXCEPTION WHEN raise_exception THEN
  IF SQLERRM NOT LIKE 'حساب مجاز نیست%' THEN RAISE; END IF;
 END;
END $$;
RESET ROLE;

UPDATE public.pv22_account_controls SET status='active' WHERE user_id='22222222-2222-4222-8222-222222222222';
UPDATE private.pv_test_emergency SET enabled=false;
SET ROLE authenticated;
DO $$
DECLARE v_channel uuid;
BEGIN
 SELECT channel_id INTO v_channel FROM public.pv_channel_test_context LIMIT 1;
 PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
 BEGIN
  PERFORM public.pv_channel_publish(v_channel,'Safe Mode blocked post');
  RAISE EXCEPTION 'FAIL: Safe Mode did not block channel publish';
 EXCEPTION WHEN raise_exception THEN
  IF SQLERRM NOT LIKE 'حساب مجاز نیست%' THEN RAISE; END IF;
 END;
END $$;
RESET ROLE;
DROP TABLE public.pv_channel_test_context;
