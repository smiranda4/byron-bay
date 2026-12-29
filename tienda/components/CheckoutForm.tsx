'use client';

import Link from 'next/link';
import { useActionState, useRef, useState, useTransition } from 'react';
import { applyCoupon, placeOrder, type CheckoutState } from '@/app/checkout/actions';
import TrackEvent from './TrackEvent';
import { cartSubtotal, useCart, type CartItem } from '@/lib/cart';
import { formatPrice } from '@/lib/format';
import { DEPARTAMENTOS, SHIPPING, SHIPPING_METHODS, shippingCost, type ShippingMethod } from '@/lib/shipping';
import { MERCADO_PAGO, whatsappUrl } from '@/lib/site';
import EmptyCart from './EmptyCart';
import Honeypot from '@/components/Honeypot';
import { useFreeShippingFrom } from './ShopSettings';

function orderText(items: CartItem[]): string {
  const lines = items.map((i) => `- ${i.qty} × ${i.name} ${i.colorName} talle ${i.size}`);
  return ['Hola! Quería hacer este pedido:', ...lines].join('\n');
}

export default function CheckoutForm() {
  const { items } = useCart();
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const [method, setMethod] = useState<ShippingMethod>('montevideo');
  const formRef = useRef<HTMLFormElement>(null);
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState<{ code: string; discount: number; label: string } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [checkingCoupon, startCouponCheck] = useTransition();
  const freeFrom = useFreeShippingFrom();

  if (items.length === 0) {
    return <EmptyCart />;
  }

  const subtotal = cartSubtotal(items);
  const discount = coupon?.discount ?? 0;
  const shipping = shippingCost(method, subtotal - discount, freeFrom);

  function checkCoupon() {
    const email = (formRef.current?.elements.namedItem('email') as HTMLInputElement | null)?.value ?? '';
    startCouponCheck(async () => {
      const result = await applyCoupon(couponInput, subtotal, email);
      if (result.ok) {
        setCoupon(result);
        setCouponError('');
      } else {
        setCoupon(null);
        setCouponError(result.message);
      }
    });
  }
  const err = state.errors ?? {};
  const v = state.values ?? {};
  const field = (name: keyof typeof err, label: string, input: React.ReactNode) => (
    <label className="checkout__field">
      <span className="pdp__label">{label}</span>
      {input}
      {err[name] && (
        <span className="checkout__error" id={`${name}-error`}>
          {err[name]}
        </span>
      )}
    </label>
  );
  const describedBy = (name: keyof typeof err) => (err[name] ? `${name}-error` : undefined);

  return (
    <form ref={formRef} action={action} className="cart-page__grid checkout" noValidate>
      <Honeypot />
      <TrackEvent
        event="begin_checkout"
        items={items.map((i) => ({ id: i.productSlug, name: i.name, variant: `${i.colorName} ${i.size}`, price: i.price, qty: i.qty }))}
        value={subtotal}
      />
      <div className="checkout__fields">
        <input type="hidden" name="lines" value={JSON.stringify(items.map((i) => ({ id: i.id, qty: i.qty })))} />
        <input type="hidden" name="coupon" value={coupon?.code ?? ''} />

        <fieldset className="checkout__group">
          <legend className="eyebrow">Tus datos</legend>
          {field('name', 'Nombre y apellido', <input name="name" defaultValue={v.name} autoComplete="name" required aria-invalid={!!err.name} aria-describedby={describedBy('name')} />)}
          {field('email', 'Email', <input name="email" defaultValue={v.email} type="email" autoComplete="email" required aria-invalid={!!err.email} aria-describedby={describedBy('email')} />)}
          {field('phone', 'Celular', <input name="phone" defaultValue={v.phone} type="tel" autoComplete="tel" placeholder="099 123 456" required aria-invalid={!!err.phone} aria-describedby={describedBy('phone')} />)}
        </fieldset>

        <fieldset className="checkout__group">
          <legend className="eyebrow">Entrega</legend>
          <div className="checkout__options">
            {SHIPPING_METHODS.map((m) => (
              <label key={m} className="checkout__option">
                <input type="radio" name="shippingMethod" value={m} defaultChecked={method === m} onChange={() => setMethod(m)} />
                <span>
                  <strong>{SHIPPING[m].label}</strong>
                  <small>{SHIPPING[m].detail}</small>
                </span>
                <span className="checkout__option-price">
                  {shippingCost(m, subtotal - discount, freeFrom) ? formatPrice(SHIPPING[m].cost) : 'Gratis'}
                </span>
              </label>
            ))}
          </div>
          {method === 'interior' && (
            <>
              {field(
                'departamento',
                'Departamento',
                <select name="departamento" defaultValue={v.departamento ?? ''} aria-invalid={!!err.departamento} aria-describedby={describedBy('departamento')}>
                  <option value="" disabled>
                    Elegí uno
                  </option>
                  {DEPARTAMENTOS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>,
              )}
              {field('city', 'Ciudad o localidad', <input name="city" defaultValue={v.city} autoComplete="address-level2" aria-invalid={!!err.city} aria-describedby={describedBy('city')} />)}
            </>
          )}
          {method !== 'retiro' &&
            field(
              'address',
              method === 'interior' ? 'Dirección o agencia DAC' : 'Dirección',
              <input name="address" defaultValue={v.address} autoComplete="street-address" placeholder="Calle, número, apto." aria-invalid={!!err.address} aria-describedby={describedBy('address')} />,
            )}
          <label className="checkout__field">
            <span className="pdp__label">Notas (opcional)</span>
            <textarea name="notes" defaultValue={v.notes} rows={2} placeholder="Horario, referencia, regalo…" />
          </label>
          <label className="admin__toggle checkout__optin">
            <input type="checkbox" name="newsletter" defaultChecked={v.newsletter === 'on'} />
            Quiero recibir novedades y descuentos por mail
          </label>
        </fieldset>
      </div>

      <div className="cart-summary">
        <ul className="checkout__items">
          {items.map((i) => (
            <li key={i.id}>
              <span>
                {i.qty} × {i.name} · {i.colorName} · {i.size}
              </span>
              <span>{formatPrice(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="cart-summary__row">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        {coupon ? (
          <div className="cart-summary__row checkout__discount">
            <span>
              Cupón {coupon.code} ({coupon.label}){' '}
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  setCoupon(null);
                  setCouponInput('');
                }}
              >
                Quitar
              </button>
            </span>
            <span>−{formatPrice(discount)}</span>
          </div>
        ) : (
          <div className="checkout__coupon">
            <label className="visually-hidden" htmlFor="coupon-code">
              Cupón de descuento
            </label>
            <input
              id="coupon-code"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  checkCoupon();
                }
              }}
              placeholder="Cupón de descuento"
              autoCapitalize="characters"
              autoComplete="off"
              aria-invalid={!!couponError}
              aria-describedby={couponError ? 'coupon-error' : undefined}
            />
            <button type="button" className="btn btn--outline" onClick={checkCoupon} disabled={checkingCoupon || !couponInput.trim()}>
              {checkingCoupon ? '…' : 'Aplicar'}
            </button>
            {couponError && (
              <span className="checkout__error" id="coupon-error" role="alert">
                {couponError}
              </span>
            )}
          </div>
        )}
        <div className="cart-summary__row">
          <span>Envío</span>
          <span>{shipping ? formatPrice(shipping) : 'Gratis'}</span>
        </div>
        <div className="cart-summary__row checkout__total">
          <span>Total</span>
          <strong>{formatPrice(subtotal - discount + shipping)}</strong>
        </div>
        {state.message && (
          <p className="checkout__message" role="alert">
            {state.message}
          </p>
        )}
        {state.whatsapp ? (
          <a className="btn btn--dark btn--block" href={whatsappUrl(orderText(items))} target="_blank" rel="noopener noreferrer">
            Pedir por WhatsApp
          </a>
        ) : (
          <>
            {!MERCADO_PAGO && (
              <p className="cart-summary__note">
                Todavía no cobramos en la web. Cuando confirmes, te escribimos por WhatsApp para coordinar el pago y la entrega.
              </p>
            )}
            <button type="submit" className="btn btn--dark btn--block" disabled={pending}>
              {pending ? 'Enviando…' : 'Confirmar pedido'}
            </button>
          </>
        )}
        <Link href="/carrito" className="link-button">
          Volver al carrito
        </Link>
      </div>
    </form>
  );
}
