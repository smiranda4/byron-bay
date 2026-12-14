import type { Metadata } from 'next';
import CartPageView from '@/components/CartPageView';

export const metadata: Metadata = { title: 'Carrito' };

export default function CartPage() {
  return (
    <section className="cart-page">
      <h1 className="h2">Tu carrito</h1>
      <CartPageView />
    </section>
  );
}
