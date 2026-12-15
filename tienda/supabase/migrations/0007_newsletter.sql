-- Newsletter: emails de quienes quieren recibir novedades (desde el pie de
-- la tienda o el checkout). Se corre una vez en el SQL Editor de Supabase.

create table public.newsletter_subscribers (
  email           text primary key check (email = lower(email)),
  source          text not null default 'pie',
  created_at      timestamptz not null default now(),
  unsubscribed_at timestamptz
);

alter table public.newsletter_subscribers enable row level security;
grant select, insert, update, delete on public.newsletter_subscribers to service_role;
