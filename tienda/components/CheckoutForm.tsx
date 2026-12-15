'use client';

import Link from 'next/link';
import { useActionState, useState } from 'react';
import { placeOrder, type CheckoutState } from '@/app/checkout/actions';
import { cartSubtotal, useCart, type CartItem } from '@/lib/cart';
import { formatPrice } from '@/lib/format';
import { DEPARTAMENTOS, SHIPPING, SHIPPING_METHODS, shippingCost, type ShippingMethod } from '@/lib/shipping';
import { whatsappUrl } from '@/lib/site';

function orderText(items: CartItem[]): string {
  const lines = items.map((i) => `- ${i.qty} × ${i.name} ${i.colorName} talle ${i.size}`);
  return ['Hola! Quería hacer este pedido:', ...lines].join('\n');
}

export default function CheckoutForm() {
  const { items } = useCart();
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});
  const [method, setMethod] = useState<ShippingMethod>('montevideo');

  if (items.length === 0) {
    return (
      <div className="cart-page__empty">
        <p>Tu carrito está vacío.</p>
        <Link href="/productos" className="btn btn--dark">
          Ver colección
        </Link>
      </div>
    );
  }

  const subtotal = cartSubtotal(items);
  const shipping = shippingCost(method);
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
    <form action={action} className="cart-page__grid checkout" noValidate>
      <div className="checkout__fields">
        <input type="hidden" name="lines" value={JSON.stringify(items.map((i) => ({ id: i.id, qty: i.qty })))} />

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
                <span className="checkout__option-price">{SHIPPING[m].cost ? formatPrice(SHIPPING[m].cost) : 'Gratis'}</span>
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
        <div className="cart-summary__row">
          <span>Envío</span>
          <span>{shipping ? formatPrice(shipping) : 'Gratis'}</span>
        </div>
        <div className="cart-summary__row checkout__total">
          <span>Total</span>
          <strong>{formatPrice(subtotal + shipping)}</strong>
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
          <button type="submit" className="btn btn--dark btn--block" disabled={pending}>
            {pending ? 'Enviando…' : 'Confirmar pedido'}
          </button>
        )}
        <Link href="/carrito" className="link-button">
          Volver al carrito
        </Link>
      </div>
    </form>
  );
}
