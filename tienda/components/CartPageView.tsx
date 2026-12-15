'use client';

import { useCart } from '@/lib/cart';
import EmptyCart from './EmptyCart';
import CartLines from './CartLines';
import CartSummary from './CartSummary';

export default function CartPageView() {
  const { items } = useCart();

  if (items.length === 0) {
    return <EmptyCart />;
  }

  return (
    <div className="cart-page__grid">
      <CartLines items={items} />
      <CartSummary items={items} />
    </div>
  );
}
