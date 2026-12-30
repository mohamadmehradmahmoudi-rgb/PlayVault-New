\set ON_ERROR_STOP on
SET ROLE authenticated;
DO $$
DECLARE v_channel uuid; v_post uuid; v_admin uuid:='33333333-3333-4333-8333-333333333333';
BEGIN
 PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
 v_channel:=public.pv_channel_create('کانال آزمایشی','تست مجوزهای کانال',true,true);
 v_post:=public.pv_channel_publish(v_channel,'پست مالک');
 IF v_post IS NULL THEN RAISE EXCEPTION 'owner publish returned null'; END IF;
 PERFORM public.pv_channel_set_admin(v_channel,v_admin,true);
 PERFORM set_config('request.jwt.claim.sub',v_admin::text,false);
 IF public.pv_channel_publish(v_channel,'پست مدیر') IS NULL THEN RAISE EXCEPTION 'channel admin publish failed'; END IF;
 PERFORM set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
 PERFORM public.pv_channel_toggle_subscription(v_channel,true);
 BEGIN
  PERFORM public.pv_channel_publish(v_channel,'پست غیرمجاز');
  RAISE EXCEPTION 'FAIL: follower was able to publish';
 EXCEPTION WHEN raise_exception THEN
  IF SQLERRM NOT LIKE 'فقط مالک یا مدیر کانال اجازه انتشار پست دارد%' THEN RAISE; END IF;
 END;
 PERFORM public.pv_channel_toggle_reaction(v_post,'👍');
 PERFORM public.pv_channel_add_comment(v_post,'نظر دنبال‌کننده');
 PERFORM public.pv_channel_set_notifications(v_channel,false);\n IF public.pv_channel_get_notifications(v_channel) IS DISTINCT FROM false THEN RAISE EXCEPTION 'notification preference did not persist'; END IF;
 IF public.pv_channel_record_view(v_post)<1 THEN RAISE EXCEPTION 'view counter did not record subscriber view'; END IF;\n PERFORM public.pv_channel_record_views(v_channel,ARRAY[v_post]);
 PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
 PERFORM public.pv_channel_pin_post(v_channel,v_post);
 PERFORM public.pv_channel_edit_post(v_post,'پست ویرایش‌شده توسط مالک');
 PERFORM public.pv_channel_create_poll(v_channel,'کدام بازی؟','["Minecraft","Sonic"]'::jsonb,null);
 PERFORM set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
 PERFORM public.pv_channel_vote_poll((SELECT id FROM public.pv_channel_polls WHERE channel_id=v_channel LIMIT 1),1);
 PERFORM public.pv_channel_report_post(v_post,'گزارش آزمایشی برای بررسی');
 PERFORM set_config('request.jwt.claim.sub','11111111-1111-4111-8111-111111111111',false);
 PERFORM public.pv_channel_review_report((SELECT id FROM public.pv_channel_reports WHERE channel_id=v_channel LIMIT 1),'resolved');
 IF (SELECT pinned_post_id FROM public.pv_channels WHERE id=v_channel) IS DISTINCT FROM v_post THEN RAISE EXCEPTION 'pinning failed'; END IF;
 IF (SELECT edited_at IS NULL FROM public.pv_channel_posts WHERE id=v_post) THEN RAISE EXCEPTION 'post edit timestamp missing'; END IF;
 IF (SELECT count(*) FROM public.pv_channel_audit_log WHERE channel_id=v_channel)<3 THEN RAISE EXCEPTION 'audit trail incomplete'; END IF;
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
 INSERT INTO public.pv_channel_test_context(channel_id,post_id,admin_id) VALUES(v_channel,v_post,v_admin);
END $$;
RESET ROLE;

UPDATE public.pv22_account_controls SET status='suspended' WHERE user_id='22222222-2222-4222-8222-222222222222';
SET ROLE authenticated;
DO $$
DECLARE v_channel uuid; v_visible integer;
BEGIN
 SELECT channel_id INTO v_channel FROM public.pv_channel_test_context LIMIT 1;
 PERFORM set_config('request.jwt.claim.sub','22222222-2222-4222-8222-222222222222',false);
 SELECT count(*) INTO v_visible FROM public.pv_channel_posts;
 IF v_visible<>0 THEN RAISE EXCEPTION 'suspended account can still read channel posts'; END IF;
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
