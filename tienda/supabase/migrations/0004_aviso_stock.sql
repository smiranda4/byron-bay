-- Aviso de "volvió el stock": el cliente deja su email en un talle agotado y
-- le llega un mail cuando se carga stock. Se corre una vez en el SQL Editor.

create table public.stock_alerts (
  id          bigint generated always as identity primary key,
  variant_id  text not null references public.variants (id) on update cascade on delete cascade,
  email       text not null,
  created_at  timestamptz not null default now(),
  notified_at timestamptz
);

-- Un solo aviso pendiente por persona y talle.
create unique index stock_alerts_pending_idx on public.stock_alerts (variant_id, lower(email)) where notified_at is null;

alter table public.stock_alerts enable row level security;
grant select, insert, update, delete on public.stock_alerts to service_role;
