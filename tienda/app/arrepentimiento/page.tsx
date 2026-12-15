import type { Metadata } from 'next';
import Link from 'next/link';
import WithdrawalForm from '@/components/WithdrawalForm';

export const metadata: Metadata = {
  title: 'Botón de arrepentimiento',
  description: 'Arrepentite de tu compra dentro de los 10 días corridos desde que la recibiste.',
};

export default function WithdrawalPage() {
  return (
    <article className="legal">
      <p className="eyebrow">Ley 17.250 · Art. 16</p>
      <h1 className="h2">Botón de arrepentimiento</h1>
      <p>
        Si compraste por la web, tenés <strong>10 días corridos</strong> desde que recibiste el pedido para arrepentirte, sin dar
        explicaciones. Completá este formulario y te escribimos para coordinar la devolución. Más detalles en{' '}
        <Link href="/cambios-y-devoluciones">cambios y devoluciones</Link>.
      </p>
      <WithdrawalForm />
    </article>
  );
}
