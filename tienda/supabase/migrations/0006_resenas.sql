-- Reseñas con fotos. Solo puede dejar una quien recibió el pedido (desde la
-- página de su pedido), y se publican cuando las aprobás en el admin.
-- Se corre una vez en el SQL Editor de Supabase.

create table public.reviews (
  id           bigint generated always as identity primary key,
  product_slug text not null references public.products (slug) on update cascade on delete cascade,
  order_id     uuid references public.orders (id) on delete set null,
  author_name  text not null,
  rating       smallint not null check (rating between 1 and 5),
  body         text not null default '',
  photo        text,
  approved     boolean not null default false,
  created_at   timestamptz not null default now()
);

-- Una reseña por producto en cada pedido.
create unique index reviews_order_product_idx on public.reviews (order_id, product_slug);
create index reviews_product_idx on public.reviews (product_slug, created_at desc) where approved;

alter table public.reviews enable row level security;
grant select on public.reviews to anon, authenticated;
grant select, insert, update, delete on public.reviews to service_role;

-- La tienda muestra solo las aprobadas.
create policy "reseñas aprobadas visibles" on public.reviews
  for select to anon, authenticated using (approved);
