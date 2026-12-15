-- Seguimiento de pedidos: número de envío (DAC u otro) que se carga al
-- marcar el pedido como enviado. Se corre una vez en el SQL Editor.

alter table public.orders add column tracking_code text;
