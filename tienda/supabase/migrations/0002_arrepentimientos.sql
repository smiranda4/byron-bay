-- Botón de arrepentimiento (Ley 17.250, art. 16, en la redacción de la Ley
-- de Rendición de Cuentas 2025): obligatorio en las tiendas online desde el
-- 1/1/2027. Guarda cada pedido de arrepentimiento que llega desde la web.
-- Se corre una vez en el SQL Editor de Supabase.

create table public.withdrawal_requests (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  customer_name text not null,
  email         text not null,
  phone         text,
  order_number  bigint,
  order_id      uuid references public.orders (id) on delete set null,
  reason        text,
  handled_at    timestamptz
);

create index withdrawal_requests_created_idx on public.withdrawal_requests (created_at desc);

-- Solo el servidor de la tienda (clave secreta) los lee y escribe.
alter table public.withdrawal_requests enable row level security;
grant select, insert, update, delete on public.withdrawal_requests to service_role;
