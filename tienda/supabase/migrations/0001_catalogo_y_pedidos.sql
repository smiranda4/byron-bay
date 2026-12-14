-- Tienda Byron Bay: catálogo, stock y pedidos.
-- Se corre una vez en el SQL Editor de Supabase (o con `supabase db push`).

-- ───────────── Catálogo ─────────────

create table public.products (
  slug        text primary key,
  type        text not null check (type in ('buzo', 'canguro')),
  name        text not null,
  short_name  text not null,
  -- Pesos uruguayos, IVA incluido, sin centésimos.
  price       integer not null check (price > 0),
  description text not null default '',
  details     jsonb not null default '[]'::jsonb,
  badge       text,
  position    integer not null default 0,
  active      boolean not null default true,
  updated_at  timestamptz not null default now()
);

create table public.product_colors (
  product_slug text not null references public.products (slug) on update cascade on delete cascade,
  slug         text not null,
  name         text not null,
  hex          text not null,
  image        text not null,
  position     integer not null default 0,
  primary key (product_slug, slug)
);

-- Una fila por producto + color + talle. El id es el mismo que usa el
-- carrito: "hoodie-canguro:negro:S".
create table public.variants (
  id           text primary key,
  product_slug text not null,
  color_slug   text not null,
  size         text not null check (size in ('S', 'M')),
  stock        integer not null default 0 check (stock >= 0),
  foreign key (product_slug, color_slug)
    references public.product_colors (product_slug, slug) on update cascade on delete cascade,
  unique (product_slug, color_slug, size)
);

-- ───────────── Pedidos ─────────────

create type public.order_status as enum ('pendiente', 'pagado', 'enviado', 'cancelado');

create table public.orders (
  id              uuid primary key default gen_random_uuid(),
  -- Número corto para hablar con el cliente: "BB-1001".
  number          bigint generated always as identity (start with 1001) unique,
  status          public.order_status not null default 'pendiente',
  customer_name   text not null,
  customer_email  text not null,
  customer_phone  text not null,
  -- 'montevideo', 'interior' o 'retiro'.
  shipping_method text not null,
  shipping_address jsonb,
  notes           text,
  subtotal        integer not null check (subtotal >= 0),
  shipping_cost   integer not null default 0 check (shipping_cost >= 0),
  total           integer not null check (total >= 0),
  mp_preference_id text,
  mp_payment_id    text unique,
  created_at      timestamptz not null default now(),
  paid_at         timestamptz,
  shipped_at      timestamptz
);

-- Copia nombre, color y precio al momento de la compra, así el pedido no
-- cambia si después se edita el catálogo.
create table public.order_items (
  id           bigint generated always as identity primary key,
  order_id     uuid not null references public.orders (id) on delete cascade,
  variant_id   text not null references public.variants (id) on update cascade,
  product_name text not null,
  color_name   text not null,
  size         text not null,
  unit_price   integer not null check (unit_price >= 0),
  qty          integer not null check (qty > 0)
);

create index order_items_order_id_idx on public.order_items (order_id);
create index orders_status_idx on public.orders (status, created_at desc);

-- ───────────── Permisos ─────────────
-- El catálogo se puede leer con la clave pública. Los pedidos solo los toca
-- el servidor de la tienda con la clave secreta (que ignora estas reglas).

alter table public.products       enable row level security;
alter table public.product_colors enable row level security;
alter table public.variants       enable row level security;
alter table public.orders         enable row level security;
alter table public.order_items    enable row level security;

-- Los proyectos nuevos de Supabase ya no exponen las tablas a la API
-- automáticamente: cada rol necesita su permiso explícito.
grant select on public.products, public.product_colors, public.variants to anon, authenticated;
grant select, insert, update, delete
  on public.products, public.product_colors, public.variants, public.orders, public.order_items
  to service_role;

create policy "catálogo visible" on public.products
  for select to anon, authenticated using (active);
create policy "colores visibles" on public.product_colors
  for select to anon, authenticated using (
    exists (select 1 from public.products p where p.slug = product_slug and p.active)
  );
create policy "stock visible" on public.variants
  for select to anon, authenticated using (
    exists (select 1 from public.products p where p.slug = product_slug and p.active)
  );

-- ───────────── Confirmar un pago ─────────────
-- La llama el aviso de Mercado Pago cuando un pago se aprueba. En una sola
-- transacción descuenta el stock de cada prenda y marca el pedido como
-- pagado. Si algún talle ya no alcanza, no descuenta nada y avisa con el
-- error 'sin_stock' para devolver el dinero. Llamarla dos veces con el
-- mismo pedido no descuenta dos veces.

create function public.confirm_order_paid(p_order_id uuid, p_payment_id text)
returns public.order_status
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status public.order_status;
  v_item   record;
begin
  select status into v_status from public.orders where id = p_order_id for update;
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

  update public.orders
  set status = 'pagado', paid_at = now(), mp_payment_id = p_payment_id
  where id = p_order_id;
  return 'pagado';
end;
$$;

revoke execute on function public.confirm_order_paid(uuid, text) from public, anon, authenticated;
grant execute on function public.confirm_order_paid(uuid, text) to service_role;
