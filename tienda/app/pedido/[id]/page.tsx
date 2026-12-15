import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import ClearCart from '@/components/ClearCart';
import ReviewForm from '@/components/ReviewForm';
import TrackEvent from '@/components/TrackEvent';
import { formatPrice } from '@/lib/format';
import { getOrder, type Order } from '@/lib/orders';
import { productSlugOf, reviewableProducts } from '@/lib/reviews';
import { orderLabel, SHIPPING } from '@/lib/shipping';
import { whatsappUrl } from '@/lib/site';

const dateFormat = new Intl.DateTimeFormat('es-UY', { day: 'numeric', month: 'short', timeZone: 'America/Montevideo' });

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
  const toReview = (await reviewableProducts(order)).filter((p) => !p.reviewed);

  return (
    <>
      <ClearCart />
      {order.status !== 'cancelado' && (
        <TrackEvent
          event="purchase"
          once={order.id}
          transactionId={label}
          value={order.total}
          items={order.order_items.map((i) => ({ id: productSlugOf(i.variant_id), name: i.product_name, variant: `${i.color_name} ${i.size}`, price: i.unit_price, qty: i.qty }))}
        />
      )}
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

      {order.status !== 'cancelado' && <OrderTimeline order={order} />}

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
          {order.tracking_code && (
            <div>
              <p className="pdp__label">Número de seguimiento</p>
              <p>{order.tracking_code}</p>
            </div>
          )}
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
      {toReview.length > 0 && (
        <section className="order__reviews" aria-labelledby="review-title">
          <h2 className="h2" id="review-title">
            ¿Qué te pareció?
          </h2>
          <p>Contanos cómo te quedó. Si sumás una foto con la prenda puesta, nos ayudás un montón.</p>
          {toReview.map((p) => (
            <ReviewForm key={p.slug} orderId={order.id} productSlug={p.slug} productName={p.name} defaultName={`${firstName} ${order.customer_name.split(' ')[1]?.[0] ?? ''}`.trim()} />
          ))}
        </section>
      )}
    </>
  );
}

function OrderTimeline({ order }: { order: Order }) {
  const steps = [
    { label: 'Recibido', at: order.created_at },
    { label: 'Pagado', at: order.paid_at },
    { label: order.shipping_method === 'retiro' ? 'Listo para retirar' : 'Enviado', at: order.shipped_at },
  ];
  return (
    <ol className="order__timeline" aria-label="Estado del pedido">
      {steps.map((s) => (
        <li key={s.label} className={s.at ? 'is-done' : undefined}>
          <span className="order__dot" aria-hidden="true" />
          <span>{s.label}</span>
          <small>{s.at ? dateFormat.format(new Date(s.at)) : 'Pendiente'}</small>
        </li>
      ))}
    </ol>
  );
}
