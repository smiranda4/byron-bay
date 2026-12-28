import Link from 'next/link';
import { logoutAction } from '@/app/admin/actions';

const TABS = [
  { key: 'resumen', label: 'Resumen' },
  { key: 'pedidos', label: 'Pedidos' },
  { key: 'productos', label: 'Productos' },
  { key: 'categorias', label: 'Categorías' },
  { key: 'cupones', label: 'Cupones' },
  { key: 'envios', label: 'Envíos' },
  { key: 'resenas', label: 'Reseñas' },
  { key: 'newsletter', label: 'Newsletter' },
  { key: 'arrepentimientos', label: 'Arrepentimientos' },
] as const;

export type AdminTab = (typeof TABS)[number]['key'];

export default function AdminNav({ current }: { current: AdminTab }) {
  return (
    <nav className="admin__nav" aria-label="Panel de admin">
      <p className="eyebrow">Panel de admin</p>
      <div className="tabs">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={`/admin/${t.key}`}
            className={`tab${current === t.key ? ' is-active' : ''}`}
            aria-current={current === t.key ? 'page' : undefined}
          >
            {t.label}
          </Link>
        ))}
      </div>
      <form action={logoutAction}>
        <button type="submit" className="link-button">
          Salir
        </button>
      </form>
    </nav>
  );
}
