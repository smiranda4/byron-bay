-- Seguridad: freno contra el spam y privacidad de las reseñas.
-- Se corre una vez en el SQL Editor de Supabase. Se puede correr de nuevo sin problema.

-- ───────────── Límite de intentos ─────────────
-- Cuenta cuántas veces una misma conexión usó un formulario en un rato
-- (la tienda guarda la IP resumida, nunca la real).

create table if not exists public.rate_limits (
  key      text primary key,
  hits     integer not null,
  reset_at timestamptz not null
);

alter table public.rate_limits enable row level security;
grant select, insert, update, delete on public.rate_limits to service_role;

-- Suma un intento y devuelve true si todavía está dentro del límite.
create or replace function public.hit_rate_limit(p_key text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_hits integer;
begin
  insert into public.rate_limits as r (key, hits, reset_at)
  values (p_key, 1, now() + make_interval(secs => p_window_seconds))
  on conflict (key) do update set
    hits     = case when r.reset_at <= now() then 1 else r.hits + 1 end,
    reset_at = case when r.reset_at <= now() then excluded.reset_at else r.reset_at end
  returning hits into v_hits;

  -- De vez en cuando se borran las cuentas viejas.
  if random() < 0.01 then
    delete from public.rate_limits where reset_at < now() - interval '1 day';
  end if;

  return v_hits <= p_max;
end;
$$;

revoke execute on function public.hit_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, integer, integer) to service_role;

-- ───────────── Reseñas ─────────────
-- Con la clave pública solo se pueden leer estas columnas. Antes también se
-- veía order_id, y con ese id se abría la página del pedido con los datos
-- del cliente.

revoke select on public.reviews from anon, authenticated;
grant select (id, product_slug, author_name, rating, body, photo, approved, created_at)
  on public.reviews to anon, authenticated;
