import 'server-only';
import { after } from 'next/server';
import { layout, sendEmail } from './email';
import { formatPrice } from './format';
import type { Order } from './orders';
import { getOrder } from './orders';
import { orderLabel, SHIPPING } from './shipping';
import { siteUrl } from './site';

// Mails de seguimiento: pedido recibido, pago confirmado, enviado y
// cancelado. Salen después de responder, para no demorar al cliente ni al
// admin. Además, si hay ADMIN_EMAIL, avisa a la tienda de cada pedido nuevo.

export type OrderEmailKind = 'recibido' | 'pagado' | 'enviado' | 'cancelado';

function summary(order: Order): [string, string][] {
  return [
    ...order.order_items.map((i): [string, string] => [`${i.qty} × ${i.product_name} ${i.color_name} talle ${i.size}`, formatPrice(i.unit_price * i.qty)]),
    ...(order.discount > 0 ? [[`Cupón ${order.coupon_code}`, `−${formatPrice(order.discount)}`] as [string, string]] : []),
    [SHIPPING[order.shipping_method]?.label ?? 'Envío', order.shipping_cost ? formatPrice(order.shipping_cost) : 'Gratis'],
    ['Total', formatPrice(order.total)],
  ];
}

export function orderEmail(order: Order, kind: OrderEmailKind) {
  const label = orderLabel(order.number);
  const first = order.customer_name.split(' ')[0];
  const button = { label: 'Ver mi pedido', url: `${siteUrl()}/pedido/${order.id}` };
  switch (kind) {
    case 'recibido':
      return {
        subject: `Recibimos tu pedido ${label}`,
        ...layout({
          title: `¡Gracias, ${first}!`,
          paragraphs: [
            `Recibimos tu pedido ${label}. Te escribimos por WhatsApp para coordinar el pago y la entrega.`,
            'Con el botón de abajo podés ver en qué estado está cuando quieras.',
          ],
          rows: summary(order),
          button,
        }),
      };
    case 'pagado':
      return {
        subject: `Pago confirmado · ${label}`,
        ...layout({
          title: 'Pago confirmado',
          paragraphs: [
            `${first}, ya tenemos tu pago del pedido ${label}.`,
            order.shipping_method === 'retiro'
              ? 'Te escribimos para coordinar el retiro.'
              : 'Lo preparamos y te avisamos por acá cuando salga.',
          ],
          rows: summary(order),
          button,
        }),
      };
    case 'enviado':
      return {
        subject: order.shipping_method === 'retiro' ? `Tu pedido ${label} está listo` : `Tu pedido ${label} está en camino`,
        ...layout({
          title: order.shipping_method === 'retiro' ? 'Tu pedido está listo' : 'Tu pedido está en camino',
          paragraphs: [
            order.shipping_method === 'retiro'
              ? `${first}, tu pedido ${label} ya está listo para retirar.`
              : `${first}, tu pedido ${label} ya salió. ${SHIPPING[order.shipping_method]?.detail ?? ''}`.trim(),
            ...(order.tracking_code ? [`Número de seguimiento: ${order.tracking_code}`] : []),
            '¡Que lo disfrutes! Cuando lo tengas, contanos qué te pareció desde "Ver mi pedido": tu reseña (y una foto, si querés) ayuda a otros a elegir talle.',
          ],
          button,
        }),
      };
    case 'cancelado':
      return {
        subject: `Pedido ${label} cancelado`,
        ...layout({
          title: 'Pedido cancelado',
          paragraphs: [`${first}, cancelamos tu pedido ${label}.`, 'Si fue un error o querés volver a hacerlo, respondé este mail o escribinos por WhatsApp.'],
          button: { label: 'Ver la tienda', url: `${siteUrl()}/productos` },
        }),
      };
  }
}

/** Manda el mail del estado después de responder. */
export function sendOrderEmail(orderId: string, kind: OrderEmailKind): void {
  after(async () => {
    try {
      const order = await getOrder(orderId);
      if (!order) return;
      const { subject, html, text } = orderEmail(order, kind);
      await sendEmail({ to: order.customer_email, subject, html, text });

      const admin = process.env.ADMIN_EMAIL;
      if (kind === 'recibido' && admin) {
        const label = orderLabel(order.number);
        const msg = layout({
          title: `Pedido nuevo ${label}`,
          paragraphs: [`${order.customer_name} · ${order.customer_phone} · ${order.customer_email}`],
          rows: summary(order),
          button: { label: 'Abrir en el admin', url: `${siteUrl()}/admin/pedidos/${order.id}` },
        });
        await sendEmail({ to: admin, subject: `Pedido nuevo ${label} · ${formatPrice(order.total)}`, ...msg, replyTo: order.customer_email });
      }
    } catch (error) {
      console.error(`No se pudo mandar el mail "${kind}" del pedido ${orderId}:`, error);
    }
  });
}
