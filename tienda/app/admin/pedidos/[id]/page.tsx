import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import OrderActions from '@/components/admin/OrderActions';
import StatusBadge from '@/components/admin/StatusBadge';
import { requireAdmin } from '@/lib/admin-auth';
import { getAdminOrder, uyWhatsapp } from '@/lib/admin-data';
import { formatPrice } from '@/lib/format';
import { orderLabel, SHIPPING } from '@/lib/shipping';

export const metadata: Metadata = { title: 'Pedido' };

type Params = Promise<{ id: string }>;

const dateFormat = new Intl.DateTimeFormat('es-UY', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Montevideo' });

export default function AdminOrderPage({ params }: { params: Params }) {
  return (
    <section className="admin__page">
      <AdminNav current="pedidos" />
      <Suspense fallback={<p>Cargando pedido…</p>}>
        <OrderDetail params={params} />
      </Suspense>
    </section>
  );
}

async function OrderDetail({ params }: { params: Params }) {
  await requireAdmin();
  const order = await getAdminOrder((await params).id);
  if (!order) notFound();

  const label = orderLabel(order.number);
  const address = order.shipping_address;
  const waText = `Hola ${order.customer_name.split(' ')[0]}! Te escribimos de Byron Bay por tu pedido ${label}.`;

  return (
    <div className="admin__order">
      <div className="admin__order-head">
        <Link href="/admin/pedidos" className="link-button">
          ← Pedidos
        </Link>
        <h1 className="h2">Pedido {label}</h1>
        <StatusBadge status={order.status} />
      </div>

      <div className="cart-page__grid">
        <div className="order__info">
          <div>
            <p className="pdp__label">Cliente</p>
            <p>{order.customer_name}</p>
            <p>
              <a href={`mailto:${order.customer_email}`}>{order.customer_email}</a> · {order.customer_phone}
            </p>
          </div>
          <div>
            <p className="pdp__label">Entrega</p>
            <p>{SHIPPING[order.shipping_method]?.label ?? order.shipping_method}</p>
            {address && (
              <p>
                {address.address}, {address.city === address.departamento ? address.city : `${address.city}, ${address.departamento}`}
              </p>
            )}
          </div>
          {order.notes && (
            <div>
              <p className="pdp__label">Notas</p>
              <p>{order.notes}</p>
            </div>
          )}
          <div>
            <p className="pdp__label">Historial</p>
            <p>Hecho: {dateFormat.format(new Date(order.created_at))}</p>
            {order.paid_at && (
              <p>
                Pagado: {dateFormat.format(new Date(order.paid_at))}
                {order.mp_payment_id?.startsWith('manual:') ? ' (marcado a mano)' : ''}
              </p>
            )}
            {order.shipped_at && <p>Enviado: {dateFormat.format(new Date(order.shipped_at))}</p>}
            {order.tracking_code && <p>Seguimiento: {order.tracking_code}</p>}
          </div>
          <a
            className="btn btn--outline"
            href={`https://wa.me/${uyWhatsapp(order.customer_phone)}?text=${encodeURIComponent(waText)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Escribirle por WhatsApp
          </a>
        </div>

        <div className="cart-summary">
          <ul className="checkout__items">
            {order.order_items.map((i, n) => (
              <li key={n}>
                <span>
                  {i.qty} × {i.product_name} · {i.color_name} · {i.size}
                </span>
                <span>{formatPrice(i.unit_price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="cart-summary__row">
            <span>Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="cart-summary__row checkout__discount">
              <span>Cupón {order.coupon_code}</span>
              <span>−{formatPrice(order.discount)}</span>
            </div>
          )}
          <div className="cart-summary__row">
            <span>Envío</span>
            <span>{order.shipping_cost ? formatPrice(order.shipping_cost) : 'Gratis'}</span>
          </div>
          <div className="cart-summary__row checkout__total">
            <span>Total</span>
            <strong>{formatPrice(order.total)}</strong>
          </div>
          <OrderActions id={order.id} status={order.status} />
        </div>
      </div>
    </div>
  );
}
