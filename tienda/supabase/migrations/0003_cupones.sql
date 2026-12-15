-- Cupones de descuento. Se corre una vez en el SQL Editor de Supabase.

create table public.coupons (
  -- Lo que escribe el cliente, siempre en mayúsculas: "BIENVENIDA10".
  code           text primary key check (code ~ '^[A-Z0-9_-]{3,30}$'),
  -- 'porcentaje' (value = 10 → 10 %) o 'monto' (value = 300 → $ 300 menos).
  kind           text not null check (kind in ('porcentaje', 'monto')),
  value          integer not null check (value > 0),
  -- Compra mínima (sin envío) para poder usarlo.
  min_subtotal   integer not null default 0 check (min_subtotal >= 0),
  -- Vacío = sin límite. Se cuentan los pedidos pagados.
  max_uses       integer check (max_uses > 0),
  uses           integer not null default 0,
  -- Solo para quien nunca pagó un pedido con ese email.
  first_purchase boolean not null default false,
  -- Último día en que vale (inclusive). Vacío = no vence.
  expires_on     date,
  active         boolean not null default true,
  created_at     timestamptz not null default now(),
  check (kind <> 'porcentaje' or value <= 100)
);

alter table public.orders
  add column coupon_code text,
  add column discount integer not null default 0 check (discount >= 0);

alter table public.coupons enable row level security;
grant select, insert, update, delete on public.coupons to service_role;

-- Igual que antes, y además suma un uso al cupón del pedido.
create or replace function public.confirm_order_paid(p_order_id uuid, p_payment_id text)
returns public.order_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status public.order_status;
  v_coupon text;
  v_item   record;
begin
  select status, coupon_code into v_status, v_coupon from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'pedido_inexistente';
  end if;
  if v_status <> 'pendiente' then
    return v_status;
  end if;

  for v_item in
    select variant_id, sum(qty)::integer as qty
    from public.order_items where order_id = p_order_id
    group by variant_id order by variant_id
  loop
    update public.variants set stock = stock - v_item.qty
    where id = v_item.variant_id and stock >= v_item.qty;
    if not found then
      raise exception 'sin_stock' using detail = v_item.variant_id;
    end if;
  end loop;

  if v_coupon is not null then
    update public.coupons set uses = uses + 1 where code = v_coupon;
  end if;

  update public.orders
  set status = 'pagado', paid_at = now(), mp_payment_id = p_payment_id
  where id = p_order_id;
  return 'pagado';
end;
$$;

revoke execute on function public.confirm_order_paid(uuid, text) from public, anon, authenticated;
grant execute on function public.confirm_order_paid(uuid, text) to service_role;
