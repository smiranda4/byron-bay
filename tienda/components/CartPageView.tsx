'use client';

import Link from 'next/link';
import { useCart } from '@/lib/cart';
import CartLines from './CartLines';
import CartSummary from './CartSummary';

export default function CartPageView() {
  const { items } = useCart();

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

  return (
    <div className="cart-page__grid">
      <CartLines items={items} />
      <CartSummary items={items} />
    </div>
  );
}
