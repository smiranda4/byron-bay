-- Datos de ejemplo (los mismos de lib/catalog-example.ts). Precios y stock
-- inventados: cambialos por los reales en el Table Editor de Supabase.

insert into public.products (slug, type, name, short_name, price, description, details, badge, position) values ('hoodie-canguro', 'canguro', 'Hoodie / Canguro', 'Canguro', 2890, 'El canguro oversize de Byron Bay: algodón suave, capucha doble tela y el logo bordado tono sobre tono. Para las noches frescas y las mañanas con brisa.', '[{"label":"Corte","value":"Oversize, unisex"},{"label":"Capucha","value":"Doble tela"},{"label":"Bolsillo","value":"Canguro al frente"},{"label":"Logo","value":"Bordado + etiqueta BB"}]'::jsonb, 'Más vendido', 0);
insert into public.products (slug, type, name, short_name, price, description, details, badge, position) values ('buzo-crew-neck', 'buzo', 'Buzo / Crew neck', 'Buzo', 2490, 'El buzo de cuello redondo, oversize y unisex, con el logo bordado en el pecho. El básico que combina con todo.', '[{"label":"Corte","value":"Oversize, unisex"},{"label":"Cuello","value":"Redondo (crew neck)"},{"label":"Logo","value":"Bordado en el pecho"}]'::jsonb, null, 1);

insert into public.product_colors (product_slug, slug, name, hex, image, position) values ('hoodie-canguro', 'negro', 'Negro', '#161412', '/img/hoodie-negro.jpg', 0);
insert into public.product_colors (product_slug, slug, name, hex, image, position) values ('hoodie-canguro', 'cacao', 'Cacao', '#6B4A33', '/img/hoodie-cacao.jpg', 1);
insert into public.product_colors (product_slug, slug, name, hex, image, position) values ('hoodie-canguro', 'gris', 'Gris', '#A3A09A', '/img/hoodie-gris.jpg', 2);
insert into public.product_colors (product_slug, slug, name, hex, image, position) values ('buzo-crew-neck', 'beige', 'Beige', '#E6DACB', '/img/crew-beige.jpg', 0);
insert into public.product_colors (product_slug, slug, name, hex, image, position) values ('buzo-crew-neck', 'cacao', 'Cacao', '#6B4A33', '/img/crew-cacao.jpg', 1);
insert into public.product_colors (product_slug, slug, name, hex, image, position) values ('buzo-crew-neck', 'gris', 'Gris', '#A3A09A', '/img/crew-gris.jpg', 2);
insert into public.product_colors (product_slug, slug, name, hex, image, position) values ('buzo-crew-neck', 'negro', 'Negro', '#161412', '/img/crew-negro.jpg', 3);

insert into public.variants (id, product_slug, color_slug, size, stock) values ('hoodie-canguro:negro:S', 'hoodie-canguro', 'negro', 'S', 6);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('hoodie-canguro:negro:M', 'hoodie-canguro', 'negro', 'M', 4);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('hoodie-canguro:cacao:S', 'hoodie-canguro', 'cacao', 'S', 5);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('hoodie-canguro:cacao:M', 'hoodie-canguro', 'cacao', 'M', 3);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('hoodie-canguro:gris:S', 'hoodie-canguro', 'gris', 'S', 2);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('hoodie-canguro:gris:M', 'hoodie-canguro', 'gris', 'M', 0);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('buzo-crew-neck:beige:S', 'buzo-crew-neck', 'beige', 'S', 5);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('buzo-crew-neck:beige:M', 'buzo-crew-neck', 'beige', 'M', 5);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('buzo-crew-neck:cacao:S', 'buzo-crew-neck', 'cacao', 'S', 3);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('buzo-crew-neck:cacao:M', 'buzo-crew-neck', 'cacao', 'M', 4);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('buzo-crew-neck:gris:S', 'buzo-crew-neck', 'gris', 'S', 4);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('buzo-crew-neck:gris:M', 'buzo-crew-neck', 'gris', 'M', 2);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('buzo-crew-neck:negro:S', 'buzo-crew-neck', 'negro', 'S', 3);
insert into public.variants (id, product_slug, color_slug, size, stock) values ('buzo-crew-neck:negro:M', 'buzo-crew-neck', 'negro', 'M', 3);
