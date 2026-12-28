
alter table public.pv24_orders
  drop constraint if exists pv24_orders_status_check;
alter table public.pv24_orders
  add constraint pv24_orders_status_check
  check (status = any (array['pending_payment','under_review','approved','rejected','expired']::text[]));

create or replace function public.pv24_create_order(p_plan_key text)
returns table(id uuid, plan_key text, amount_toman integer, duration_days integer, status text)
language plpgsql
security definer
set search_path = pg_catalog, public, auth, storage, pg_temp
as $function$
declare
  v_user uuid := auth.uid();
  v_amount integer;
  v_days integer;
  v_order public.pv24_orders%rowtype;
begin
  if v_user is null then raise exception 'ابتدا وارد حساب شو.'; end if;

  if not exists (
    select 1 from public.pv24_payment_settings s
    where s.id=1 and s.enabled=true
      and s.card_number is not null
      and length(regexp_replace(s.card_number,'[^0-9]','','g'))=16
  ) then
    raise exception 'روش پرداخت هنوز توسط مدیر تنظیم و فعال نشده است.';
  end if;

  case p_plan_key
    when 'm1' then v_amount:=49000; v_days:=30;
    when 'm3' then v_amount:=129000; v_days:=90;
    when 'm6' then v_amount:=229000; v_days:=180;
    when 'y1' then v_amount:=399000; v_days:=365;
    else raise exception 'پلن معتبر نیست.';
  end case;

  update public.pv24_orders
  set status='expired'
  where user_id=v_user
    and status='pending_payment'
    and created_at < now() - interval '24 hours';

  if exists (
    select 1 from public.pv24_orders o
    where o.user_id=v_user and o.status in ('pending_payment','under_review')
  ) then
    raise exception 'یک سفارش باز داری؛ همان سفارش را ادامه بده یا تا پایان بررسی صبر کن.';
  end if;

  insert into public.pv24_orders(user_id,plan_key,amount_toman,duration_days)
  values(v_user,p_plan_key,v_amount,v_days)
  returning * into v_order;

  return query select v_order.id,v_order.plan_key,v_order.amount_toman,v_order.duration_days,v_order.status;
end;
$function$;
