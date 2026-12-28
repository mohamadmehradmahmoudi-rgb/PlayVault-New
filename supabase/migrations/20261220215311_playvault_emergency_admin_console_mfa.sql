
create or replace function public.pv_emergency_admin_dashboard()
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public, private
as $function$
declare
  v_user uuid := auth.uid();
  v_until timestamptz;
  v_owner boolean;
begin
  if v_user is null then raise exception 'admin_or_owner_only'; end if;
  v_owner := private.pv_emergency_is_owner(v_user);
  if not (v_owner or private.pv_emergency_is_admin(v_user)) then
    raise exception 'admin_or_owner_only';
  end if;
  if not v_owner and coalesce(auth.jwt()->>'aal','aal1') <> 'aal2' then
    raise exception 'mfa_required';
  end if;

  select safe_mode_until into v_until
  from private.pv_emergency_state
  where singleton = true;

  return jsonb_build_object(
    'mode', jsonb_build_object(
      'safe_mode', coalesce(v_until > now(), false),
      'until', case when v_until > now() then v_until else null end
    ),
    'incidents', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id,
        'target_user_id', i.target_user_id,
        'risk_score', i.risk_score,
        'reason', i.reason,
        'recommendation', i.recommendation,
        'status', i.status,
        'created_at', i.created_at,
        'public_approved_at', i.public_approved_at,
        'chat', coalesce((
          select jsonb_agg(jsonb_build_object(
            'sender_role', m.sender_role,
            'content', m.content,
            'created_at', m.created_at
          ) order by m.created_at)
          from private.pv_emergency_chat_messages m
          where m.incident_id = i.id
        ), '[]'::jsonb)
      ) order by i.created_at desc)
      from private.pv_emergency_incidents i
      where i.created_at > now() - interval '30 days'
    ), '[]'::jsonb)
  );
end;
$function$;
revoke all on function public.pv_emergency_admin_dashboard() from public, anon;
grant execute on function public.pv_emergency_admin_dashboard() to authenticated;
