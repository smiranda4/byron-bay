import Link from 'next/link';
import { logoutAction } from '@/app/admin/actions';

export default function AdminNav({ current }: { current: 'pedidos' | 'productos' | 'arrepentimientos' }) {
  return (
    <nav className="admin__nav" aria-label="Panel de admin">
      <p className="eyebrow">Panel de admin</p>
      <div className="tabs">
        <Link href="/admin/pedidos" className={`tab${current === 'pedidos' ? ' is-active' : ''}`} aria-current={current === 'pedidos' ? 'page' : undefined}>
          Pedidos
        </Link>
        <Link href="/admin/productos" className={`tab${current === 'productos' ? ' is-active' : ''}`} aria-current={current === 'productos' ? 'page' : undefined}>
          Productos
        </Link>
        <Link
          href="/admin/arrepentimientos"
          className={`tab${current === 'arrepentimientos' ? ' is-active' : ''}`}
          aria-current={current === 'arrepentimientos' ? 'page' : undefined}
        >
          Arrepentimientos
        </Link>
      </div>
      <form action={logoutAction}>
        <button type="submit" className="link-button">
          Salir
        </button>
      </form>
    </nav>
  );
}
