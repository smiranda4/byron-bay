import type { Metadata } from 'next';
import TrackOrderForm from '@/components/TrackOrderForm';

export const metadata: Metadata = {
  title: 'Seguir mi pedido',
  description: 'Mirá en qué estado está tu pedido con el número y tu email.',
};

export default function TrackPage() {
  return (
    <article className="legal">
      <p className="eyebrow">Pedidos</p>
      <h1 className="h2">Seguir mi pedido</h1>
      <p>Escribí el número de pedido (está en el mail que te mandamos, por ejemplo BB-1001) y el email con el que compraste.</p>
      <TrackOrderForm />
    </article>
  );
}
