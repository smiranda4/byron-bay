-- Categorías de productos (buzos, canguros, remeras, gorros...) que se
-- manejan desde el admin, cada una con sus talles y su guía de medidas.
-- Se corre una vez en el SQL Editor de Supabase. Se puede correr de nuevo sin problema.

create table if not exists public.categories (
  slug       text primary key check (slug ~ '^[a-z0-9-]{1,40}$'),
  -- "Buzo / Crew neck": el nombre de una prenda, para filtros y el pie de página.
  name       text not null,
  -- "Buzos": el título de la sección y el menú "Pilchas".
  plural     text not null,
  -- Talles en orden, ej. {S,M,L} o {Único}.
  sizes      text[] not null default '{S,M}' check (cardinality(sizes) between 1 and 8),
  -- Guía de talles: [{"label": "Ancho", "values": {"S": 59, "M": 61}}, ...]. Vacía = sin guía.
  size_chart jsonb not null default '[]'::jsonb,
  position   integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;
grant select on public.categories to anon, authenticated;
grant select, insert, update, delete on public.categories to service_role;

drop policy if exists "categorías visibles" on public.categories;
create policy "categorías visibles" on public.categories for select to anon, authenticated using (true);

-- Las dos que ya existían, con sus medidas (cm, prenda en plano).
insert into public.categories (slug, name, plural, sizes, size_chart, position) values
  ('buzo', 'Buzo / Crew neck', 'Buzos', '{S,M}', '[
    {"label": "Ancho", "values": {"S": 59, "M": 61}},
    {"label": "Largo total", "values": {"S": 67, "M": 70}},
    {"label": "Largo manga", "values": {"S": 74, "M": 79}},
    {"label": "Hombros", "values": {"S": 20, "M": 22}}
  ]', 0),
  ('canguro', 'Hoodie / Canguro', 'Hoodies', '{S,M}', '[
    {"label": "Ancho", "values": {"S": 58, "M": 62}},
    {"label": "Largo total", "values": {"S": 68, "M": 70}},
    {"label": "Largo manga", "values": {"S": 72, "M": 70}},
    {"label": "Hombros", "values": {"S": 19, "M": 19}}
  ]', 1)
on conflict (slug) do nothing;

-- Antes el tipo solo podía ser buzo o canguro y el talle S o M. Ahora el
-- tipo tiene que ser una categoría existente y el talle, uno de sus talles.
do $$
declare c record;
begin
  for c in
    select conname, conrelid::regclass::text as tbl from pg_constraint
    where contype = 'c'
      and ((conrelid = 'public.products'::regclass and pg_get_constraintdef(oid) like '%type%buzo%')
        or (conrelid = 'public.variants'::regclass and pg_get_constraintdef(oid) like '%size%''S''%'))
  loop
    execute format('alter table %s drop constraint %I', c.tbl, c.conname);
  end loop;
end $$;

alter table public.variants drop constraint if exists variants_size_length;
alter table public.variants add constraint variants_size_length check (char_length(size) between 1 and 12);

alter table public.products drop constraint if exists products_type_fkey;
alter table public.products add constraint products_type_fkey
  foreign key (type) references public.categories (slug) on update cascade on delete restrict;
