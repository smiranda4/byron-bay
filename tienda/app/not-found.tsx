import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Página no encontrada', robots: { index: false } };

export default function NotFound() {
  return (
    <section className="not-found">
      <h1 className="h2">No encontramos esta página</h1>
      <Link href="/productos" className="btn btn--dark">
        Ver colección
      </Link>
    </section>
  );
}
