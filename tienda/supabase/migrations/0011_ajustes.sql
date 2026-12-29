-- Ajustes de la tienda que se cambian desde el admin (por ahora, el monto
-- del envío gratis). Una sola fila.
-- Se corre una vez en el SQL Editor de Supabase. Se puede correr de nuevo sin problema.

create table if not exists public.store_settings (
  id                 boolean primary key default true check (id),
  -- Envío gratis a todo el país desde este monto (en pesos, ya con el cupón). 0 = no se ofrece.
  free_shipping_from integer not null default 5000 check (free_shipping_from between 0 and 1000000),
  updated_at         timestamptz not null default now()
);

alter table public.store_settings enable row level security;
grant select on public.store_settings to anon, authenticated;
grant select, insert, update on public.store_settings to service_role;

drop policy if exists "ajustes visibles" on public.store_settings;
create policy "ajustes visibles" on public.store_settings for select to anon, authenticated using (true);

insert into public.store_settings (id) values (true) on conflict (id) do nothing;
