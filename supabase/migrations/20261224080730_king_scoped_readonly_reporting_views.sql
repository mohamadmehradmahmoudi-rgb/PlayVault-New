revoke select on table public.pv29_error_events, public.pv30_feedback, public.pv24_orders, public.pv22_admin_logs from service_role;

create or replace view public.pv_king_error_events with (security_invoker = false) as
select category, message, page_path, created_at from public.pv29_error_events;

create or replace view public.pv_king_feedback with (security_invoker = false) as
select kind, title, details, page_path, status, created_at from public.pv30_feedback;

create or replace view public.pv_king_orders_summary with (security_invoker = false) as
select status, plan_key, created_at from public.pv24_orders;

create or replace view public.pv_king_admin_logs with (security_invoker = false) as
select action, created_at from public.pv22_admin_logs;

grant select on table public.pv_king_error_events, public.pv_king_feedback, public.pv_king_orders_summary, public.pv_king_admin_logs to service_role;
