import type { NextRequest } from 'next/server';
import { STATUS_LABELS } from '@/components/admin/StatusBadge';
import { requireAdmin } from '@/lib/admin-auth';
import { listOrdersForExport, ORDER_STATUSES, type OrderStatus } from '@/lib/admin-data';
import { toXlsx } from '@/lib/xlsx';
import { orderLabel, SHIPPING } from '@/lib/shipping';

// Descarga los pedidos como planilla de Excel. ?estado= filtra igual que la lista.

// "2026-12-15 18:30", que Excel ordena bien.
const dateFormat = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Montevideo' });
const date = (value: string | null) => (value ? dateFormat.format(new Date(value)) : '');

export async function GET(request: NextRequest) {
  await requireAdmin();
  const estado = request.nextUrl.searchParams.get('estado');
  const status = ORDER_STATUSES.includes(estado as OrderStatus) ? (estado as OrderStatus) : undefined;
  const orders = await listOrdersForExport(status);

  const file = toXlsx(
    'Pedidos',
    ['Pedido', 'Fecha', 'Estado', 'Cliente', 'Email', 'Celular', 'Entrega', 'Departamento', 'Ciudad', 'Dirección', 'Prendas', 'Cantidad',
      'Subtotal', 'Cupón', 'Descuento', 'Envío', 'Total', 'Pagado', 'Enviado', 'Seguimiento', 'Notas'],
    orders.map((o) => [
      orderLabel(o.number),
      date(o.created_at),
      STATUS_LABELS[o.status],
      o.customer_name,
      o.customer_email,
      o.customer_phone,
      SHIPPING[o.shipping_method]?.label ?? o.shipping_method,
      o.shipping_address?.departamento,
      o.shipping_address?.city,
      o.shipping_address?.address,
      o.order_items.map((i) => `${i.qty} × ${i.product_name} ${i.color_name} ${i.size}`).join(', '),
      o.order_items.reduce((n, i) => n + i.qty, 0),
      o.subtotal,
      o.coupon_code,
      o.discount || null,
      o.shipping_cost,
      o.total,
      date(o.paid_at),
      date(o.shipped_at),
      o.tracking_code,
      o.notes,
    ]),
    [10, 17, 11, 22, 26, 13, 20, 14, 14, 28, 44, 9, 10, 14, 10, 8, 10, 17, 17, 16, 30],
  );

  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Montevideo' }).format(new Date());
  return new Response(file, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="pedidos-${status ?? 'todos'}-${today}.xlsx"`,
      'Cache-Control': 'no-store',
    },
  });
}
