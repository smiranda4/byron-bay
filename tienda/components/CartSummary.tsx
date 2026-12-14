'use client';

import Link from 'next/link';
import { cartSubtotal, type CartItem } from '@/lib/cart';
import { formatPrice } from '@/lib/format';

export default function CartSummary({ items }: { items: CartItem[] }) {
  return (
    <div className="cart-summary">
      <div className="cart-summary__row">
        <span>Subtotal</span>
        <strong>{formatPrice(cartSubtotal(items))}</strong>
      </div>
      <p className="cart-summary__note">El envío se calcula al finalizar la compra.</p>
      <Link href="/checkout" className="btn btn--dark btn--block">
        Finalizar compra
      </Link>
    </div>
  );
}
