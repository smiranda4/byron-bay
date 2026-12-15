import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import ClearCart from '@/components/ClearCart';
import { formatPrice } from '@/lib/format';
import { getOrder } from '@/lib/orders';
import { orderLabel, SHIPPING } from '@/lib/shipping';
import { whatsappUrl } from '@/lib/site';

export const metadata: Metadata = { title: 'Tu pedido', robots: { index: false } };

type Params = Promise<{ id: string }>;

export default function OrderPage({ params }: { params: Params }) {
  return (
    <section className="cart-page">
      <Suspense fallback={<p>Cargando tu pedido…</p>}>
        <OrderDetail params={params} />
      </Suspense>
    </section>
  );
}

async function OrderDetail({ params }: { params: Params }) {
  const order = await getOrder((await params).id);
  if (!order) notFound();

  const label = orderLabel(order.number);
  const firstName = order.customer_name.split(' ')[0];
  const address = order.shipping_address;

  return (
    <>
      <ClearCart />
      <div className="order__head">
        <p className="eyebrow">Pedido {label}</p>
        <h1 className="h2">¡Gracias, {firstName}!</h1>
        <p className="order__lead">
          {order.status === 'pendiente'
            ? 'Recibimos tu pedido. Te escribimos por WhatsApp para coordinar el pago y la entrega.'
            : order.status === 'pagado'
              ? 'Tu pago está aprobado. Te avisamos cuando lo despachemos.'
              : order.status === 'enviado'
                ? 'Tu pedido ya está en camino.'
                : 'Este pedido fue cancelado.'}
        </p>
      </div>

      <div className="cart-page__grid">
        <div className="order__info">
          <div>
            <p className="pdp__label">Entrega</p>
            <p>{SHIPPING[order.shipping_method].label}</p>
            {address && (
              <p>
                {address.address}, {address.city === address.departamento ? address.city : `${address.city}, ${address.departamento}`}
              </p>
            )}
          </div>
          <div>
            <p className="pdp__label">Contacto</p>
            <p>
              {order.customer_email} · {order.customer_phone}
            </p>
          </div>
          {order.status === 'pendiente' && (
            <a className="btn btn--outline" href={whatsappUrl(`Hola! Hice el pedido ${label}.`)} target="_blank" rel="noopener noreferrer">
              Escribinos por WhatsApp
            </a>
          )}
          <Link href="/productos" className="link-button">
            Seguir mirando
          </Link>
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
        </div>
      </div>
    </>
  );
}
