import Link from 'next/link';

export default function EmptyCart({ className = 'cart-page__empty', onNavigate }: { className?: string; onNavigate?: () => void }) {
  return (
    <div className={className}>
      <p>Tu carrito está vacío.</p>
      <Link href="/productos" className="btn btn--dark" onClick={onNavigate}>
        Ver colección
      </Link>
    </div>
  );
}
