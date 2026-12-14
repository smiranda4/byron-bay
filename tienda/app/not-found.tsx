import Link from 'next/link';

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
