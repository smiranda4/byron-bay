'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import type { MenuCategory } from '@/lib/catalog';
import { cart, cartCount, useCart } from '@/lib/cart';
import { useFavorites } from '@/lib/favorites';
import { formatPrice } from '@/lib/format';
import { MERCADO_PAGO } from '@/lib/site';
import { useFreeShippingFrom } from './ShopSettings';

/** Barra de arriba: la versión larga (compu) y la corta (celular). freeFrom sale del admin → Envíos. */
function topbar(freeFrom: number): { full: string; short: string } {
  const shippingLine = freeFrom > 0 ? `Envío gratis desde ${formatPrice(freeFrom)}` : 'Envíos a todo Uruguay';
  if (MERCADO_PAGO) return { full: `${shippingLine} · Hasta 12 cuotas con Mercado Pago`, short: `${shippingLine} · 12 cuotas` };
  if (freeFrom > 0) return { full: `${shippingLine} · Envíos a todo Uruguay`, short: shippingLine };
  return { full: 'Envíos a todo Uruguay · Retiro sin costo', short: 'Envíos a todo Uruguay' };
}

const LINKS = [
  { href: '/talles', label: 'Talles' },
  { href: '/#nosotros', label: 'Nosotros' },
];

// Fotos del menú en escritorio: con muchas categorías se muestran las primeras.
const MAX_TILES = 3;

export default function Header({ categories }: { categories: MenuCategory[] }) {
  const [menuOpen, setMenuOpen] = useState(false); // menú de celular
  const [shopOpen, setShopOpen] = useState(false); // desplegable "Pilchas"
  const [searchOpen, setSearchOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const searchInput = useRef<HTMLInputElement>(null);
  const findInput = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const router = useRouter();
  const TOPBAR = topbar(useFreeShippingFrom());
  const { items } = useCart();
  const count = cartCount(items);
  const favCount = useFavorites().length;

  useEffect(() => {
    if (!shopOpen && !searchOpen && !menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setShopOpen(false);
      setSearchOpen(false);
      setMenuOpen(false);
    };
    // Un toque o clic fuera del header también cierra.
    const onPointer = (e: PointerEvent) => {
      if (headerRef.current?.contains(e.target as Node)) return;
      setShopOpen(false);
      setSearchOpen(false);
      setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [shopOpen, searchOpen, menuOpen]);

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  function isDesktop() {
    return window.matchMedia('(min-width: 900px)').matches;
  }

  // En escritorio abre al pasar el mouse y espera un poco antes de cerrar,
  // así no se cierra si el mouse se sale un segundo camino al panel.
  function hoverShop(open: boolean) {
    if (!window.matchMedia('(hover: hover) and (min-width: 900px)').matches) return;
    clearTimeout(closeTimer.current);
    if (open) setShopOpen(true);
    else closeTimer.current = setTimeout(() => setShopOpen(false), 150);
  }

  function closeAll() {
    setMenuOpen(false);
    setShopOpen(false);
    setSearchOpen(false);
  }

  function search(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const q = String(new FormData(form).get('q') ?? '').trim();
    router.push(q ? `/productos?q=${encodeURIComponent(q)}` : '/productos');
    form.reset();
    (document.activeElement as HTMLElement | null)?.blur();
    closeAll();
  }

  const tiles = categories.slice(0, MAX_TILES);

  return (
    <>
      <div className="topbar">
        <span className="topbar__full">{TOPBAR.full}</span>
        <span className="topbar__short">{TOPBAR.short}</span>
      </div>
      <header className={`nav${menuOpen ? ' is-open' : ''}`} ref={headerRef}>
        <button
          className="nav__burger"
          type="button"
          aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuOpen}
          aria-controls="menu"
          onClick={() => {
            setMenuOpen((o) => !o);
            setSearchOpen(false);
          }}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className="nav__links" id="menu" aria-label="Principal">
          <div className={`shop${shopOpen ? ' is-open' : ''}`} onMouseEnter={() => hoverShop(true)} onMouseLeave={() => hoverShop(false)}>
            <button
              type="button"
              className="shop__toggle"
              aria-expanded={shopOpen}
              aria-controls="shop-panel"
              onClick={() => {
                clearTimeout(closeTimer.current);
                setShopOpen((o) => !o);
                setSearchOpen(false);
              }}
            >
              Pilchas
              <svg className="shop__chevron" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true">
                <path d="M2 4.5 6 8.5l4-4" fill="none" stroke="currentColor" strokeWidth="1.6" />
              </svg>
            </button>
            <div className="shop__panel" id="shop-panel">
              <div className="shop__inner">
                <ul className="shop__list">
                  <li>
                    <Link href="/productos" onClick={closeAll}>
                      Ver todo
                    </Link>
                  </li>
                  {categories.map((c) => (
                    <li key={c.type}>
                      <Link href={`/productos?tipo=${c.type}`} onClick={closeAll}>
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
                <ul className="shop__extra">
                  <li>
                    <Link href="/talles" onClick={closeAll}>
                      Guía de talles
                    </Link>
                  </li>
                  <li>
                    <Link href="/favoritos" onClick={closeAll}>
                      Mis favoritos
                    </Link>
                  </li>
                  <li>
                    <Link href="/seguimiento" onClick={closeAll}>
                      Seguir mi pedido
                    </Link>
                  </li>
                </ul>
                <div className="shop__tiles">
                  {tiles.map((c) => (
                    <Link key={c.type} href={`/productos?tipo=${c.type}`} className="shop__tile" onClick={closeAll} tabIndex={-1}>
                      <span className="shop__tile-img">
                        <Image src={c.image} alt="" fill sizes="200px" />
                      </span>
                      <span className="shop__tile-name">{c.label}</span>
                      <span className="shop__tile-meta">{c.models === 1 ? '1 modelo' : `${c.models} modelos`}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} onClick={closeAll}>
              {l.label}
            </Link>
          ))}
        </nav>
        <Link className="nav__logo" href="/" onClick={closeAll}>
          Byron Bay
        </Link>
        <div className="nav__actions">
          {/* En escritorio el campo se despliega hacia la izquierda al pasar el mouse por la lupa. */}
          <form className="nav-find" role="search" onSubmit={search}>
            <label className="visually-hidden" htmlFor="nav-find-q">
              Buscar productos
            </label>
            <input ref={findInput} id="nav-find-q" name="q" type="search" placeholder="Buscar" autoComplete="off" />
            <button
              type="submit"
              className="nav__icon"
              aria-label="Buscar"
              aria-expanded={searchOpen}
              aria-controls="nav-search"
              onClick={(e) => {
                if (isDesktop()) {
                  // Con el campo vacío la lupa solo lo enfoca.
                  if (!findInput.current?.value.trim()) {
                    e.preventDefault();
                    findInput.current?.focus();
                  }
                  return;
                }
                // En el celular abre la barra de búsqueda debajo del header.
                e.preventDefault();
                setSearchOpen((o) => !o);
                setShopOpen(false);
                setMenuOpen(false);
              }}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </form>
          <Link href="/favoritos" aria-label={`Favoritos, ${favCount} guardados`} className="nav__icon nav__tip" data-tip="Favoritos">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2 0 3.6 1.2 4.6 2.8h1c1-1.6 2.6-2.8 4.6-2.8 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"
                fill={favCount ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
            {favCount > 0 && <span className="nav__badge">{favCount}</span>}
          </Link>
          <button type="button" onClick={cart.open} aria-label={`Carrito, ${count} productos`} className="nav__icon nav__tip" data-tip="Carrito">
            <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
              <path
                d="M2.5 3.5h2.6l2.4 11.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1l1.9-7.3H6.1"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="9.5" cy="19.6" r="1.4" fill="currentColor" />
              <circle cx="17" cy="19.6" r="1.4" fill="currentColor" />
            </svg>
            {count > 0 && <span className="nav__badge">{count}</span>}
          </button>
        </div>
        <form className={`nav-search${searchOpen ? ' is-open' : ''}`} id="nav-search" role="search" onSubmit={search} hidden={!searchOpen}>
          <label className="visually-hidden" htmlFor="nav-q">
            Buscar productos
          </label>
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="m15.5 15.5 5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          <input ref={searchInput} id="nav-q" name="q" type="search" placeholder="Buscá prenda o color…" autoComplete="off" />
          <button type="submit" className="nav-search__go">
            Buscar
          </button>
          <button type="button" className="nav-search__close" aria-label="Cerrar búsqueda" onClick={() => setSearchOpen(false)}>
            ×
          </button>
        </form>
      </header>
    </>
  );
}
