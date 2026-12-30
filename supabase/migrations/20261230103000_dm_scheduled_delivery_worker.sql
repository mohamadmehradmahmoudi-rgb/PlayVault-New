-- Trusted scheduled-DM worker entry point.
-- Only service_role may execute this RPC. Each due row is locked with SKIP LOCKED,
-- and message creation plus queue status update occur in the same transaction.
create or replace function public.pv22_dm_process_scheduled_batch(p_limit integer default 25)
returns integer
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $$
declare
  v_item record;
  v_message_id uuid;
  v_conversation_id uuid;
  v_processed integer := 0;
  v_limit integer := greatest(1, least(coalesce(p_limit,25),50));
begin
  if auth.role() <> 'service_role' then
    raise exception 'service_role_required' using errcode='42501';
  end if;
  if not private.pv_emergency_access_allowed() then
    return 0;
  end if;

  for v_item in
    select s.id,s.sender_id,s.receiver_id,s.body,s.attachments
    from public.pv22_dm_scheduled_messages s
    where s.status='pending'
      and s.scheduled_for <= clock_timestamp()
    order by s.scheduled_for,s.created_at
    for update skip locked
    limit v_limit
  loop
    begin
      if jsonb_array_length(coalesce(v_item.attachments,'[]'::jsonb)) <> 0 then
        raise exception 'scheduled_attachments_not_supported_yet' using errcode='0A000';
      end if;

      -- The core DM routine performs the normal block, sanction, Safe Mode,
      -- recipient and rate-limit checks. This claim is scoped to this transaction.
      perform set_config('request.jwt.claim.sub',v_item.sender_id::text,true);
      select c.message_id,c.conversation_id
        into v_message_id,v_conversation_id
      from private.pv2647_send_dm_core(v_item.receiver_id,v_item.body) c;

      if v_message_id is null then
        raise exception 'scheduled_message_insert_failed';
      end if;

      update public.pv22_dm_scheduled_messages
      set status='sent',sent_message_id=v_message_id,failure_code=null,updated_at=now()
      where id=v_item.id and status='pending';
      if not found then
        raise exception 'scheduled_queue_state_changed';
      end if;
      v_processed := v_processed + 1;
    exception when others then
      update public.pv22_dm_scheduled_messages
      set status='failed',
          failure_code=left('delivery_failed_'||sqlstate,80),
          updated_at=now()
      where id=v_item.id and status='pending';
      v_processed := v_processed + 1;
    end;
  end loop;
  return v_processed;
end;
$$;

revoke all on function public.pv22_dm_process_scheduled_batch(integer) from public,anon,authenticated;
grant execute on function public.pv22_dm_process_scheduled_batch(integer) to service_role;
comment on function public.pv22_dm_process_scheduled_batch(integer) is
  'Service-role-only atomic scheduled DM worker. Text-only delivery is supported; attachment scheduling remains disabled until its scan and access lifecycle is implemented.';
