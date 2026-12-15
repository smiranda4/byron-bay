'use client';

import Link from 'next/link';
import { useState } from 'react';
import { cart, cartCount, useCart } from '@/lib/cart';
import { formatPrice } from '@/lib/format';
import { FREE_SHIPPING_FROM } from '@/lib/shipping';

const SHIPPING_LINE = FREE_SHIPPING_FROM > 0 ? `Envío gratis desde ${formatPrice(FREE_SHIPPING_FROM)}` : 'Envíos a todo Uruguay';

const LINKS = [
  { href: '/productos?tipo=buzo', label: 'Buzos' },
  { href: '/productos?tipo=canguro', label: 'Hoodies' },
  { href: '/talles', label: 'Talles' },
  { href: '/#nosotros', label: 'Nosotros' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { items } = useCart();
  const count = cartCount(items);

  return (
    <>
      <div className="topbar">
        <span className="topbar__full">{SHIPPING_LINE} · Hasta 12 cuotas con Mercado Pago</span>
        <span className="topbar__short">{SHIPPING_LINE} · 12 cuotas</span>
      </div>
      <header className={`nav${menuOpen ? ' is-open' : ''}`}>
        <button
          className="nav__burger"
          type="button"
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
          aria-controls="menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className="nav__links" id="menu" aria-label="Principal">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <Link className="nav__logo" href="/" onClick={() => setMenuOpen(false)}>
          Byron Bay
        </Link>
        <div className="nav__actions">
          <Link className="nav__action-desktop" href="/productos">
            Buscar
          </Link>
          <button type="button" onClick={cart.open} aria-label={`Carrito, ${count} productos`}>
            <span className="nav__action-desktop">Carrito </span>({count})
          </button>
        </div>
      </header>
    </>
  );
}
