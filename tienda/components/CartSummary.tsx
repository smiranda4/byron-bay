'use client';

import Link from 'next/link';
import FreeShippingBar from './FreeShippingBar';
import { cartSubtotal, type CartItem } from '@/lib/cart';
import { formatPrice } from '@/lib/format';
import { freeShipping } from '@/lib/shipping';
import { useFreeShippingFrom } from './ShopSettings';

export default function CartSummary({ items }: { items: CartItem[] }) {
  const subtotal = cartSubtotal(items);
  const freeFrom = useFreeShippingFrom();
  return (
    <div className="cart-summary">
      <FreeShippingBar subtotal={subtotal} />
      <div className="cart-summary__row">
        <span>Subtotal</span>
        <strong>{formatPrice(subtotal)}</strong>
      </div>
      <p className="cart-summary__note">{freeShipping(subtotal, freeFrom) ? 'El envío es gratis.' : 'El envío se calcula al finalizar la compra.'}</p>
      <Link href="/checkout" className="btn btn--dark btn--block">
        Finalizar compra
      </Link>
    </div>
  );
}
