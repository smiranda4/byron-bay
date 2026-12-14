import type { Metadata } from 'next';
import CheckoutForm from '@/components/CheckoutForm';

export const metadata: Metadata = { title: 'Finalizar compra', robots: { index: false } };

export default function CheckoutPage() {
  return (
    <section className="cart-page">
      <h1 className="h2">Finalizar compra</h1>
      <CheckoutForm />
    </section>
  );
}
