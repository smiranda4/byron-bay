-- Varias fotos por color: además de la principal (image), hasta 8 fotos
-- más (espalda, detalle del bordado, puesto...) que se ven en la ficha.
-- Se corre una vez en el SQL Editor de Supabase. Se puede correr de nuevo sin problema.

alter table public.product_colors add column if not exists gallery text[] not null default '{}';

alter table public.product_colors drop constraint if exists product_colors_gallery_max;
alter table public.product_colors add constraint product_colors_gallery_max check (cardinality(gallery) <= 8);
