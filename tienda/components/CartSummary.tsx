'use client';

import Link from 'next/link';
import FreeShippingBar from './FreeShippingBar';
import { cartSubtotal, type CartItem } from '@/lib/cart';
import { formatPrice } from '@/lib/format';
import { freeShipping } from '@/lib/shipping';

export default function CartSummary({ items }: { items: CartItem[] }) {
  const subtotal = cartSubtotal(items);
  return (
    <div className="cart-summary">
      <FreeShippingBar subtotal={subtotal} />
      <div className="cart-summary__row">
        <span>Subtotal</span>
        <strong>{formatPrice(subtotal)}</strong>
      </div>
      <p className="cart-summary__note">{freeShipping(subtotal) ? 'El envío es gratis.' : 'El envío se calcula al finalizar la compra.'}</p>
      <Link href="/checkout" className="btn btn--dark btn--block">
        Finalizar compra
      </Link>
    </div>
  );
}
