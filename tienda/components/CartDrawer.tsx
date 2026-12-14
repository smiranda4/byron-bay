'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { cart, cartCount, useCart } from '@/lib/cart';
import CartLines from './CartLines';
import CartSummary from './CartSummary';

export default function CartDrawer() {
  const { items, open } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    document.body.classList.add('no-scroll');
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && cart.close();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
      previous?.focus();
    };
  }, [open]);

  return (
    <div className={`drawer${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
      <div className="drawer__backdrop" onClick={cart.close} />
      <div
        className="drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        tabIndex={-1}
        ref={panelRef}
      >
        <div className="drawer__head">
          <h2 id="drawer-title" className="drawer__title">
            Tu carrito ({cartCount(items)})
          </h2>
          <button type="button" className="drawer__close" aria-label="Cerrar carrito" onClick={cart.close}>
            ✕
          </button>
        </div>
        {items.length === 0 ? (
          <div className="drawer__empty">
            <p>Tu carrito está vacío.</p>
            <Link href="/productos" className="btn btn--dark" onClick={cart.close}>
              Ver colección
            </Link>
          </div>
        ) : (
          <>
            <div className="drawer__body">
              <CartLines items={items} onNavigate={cart.close} />
            </div>
            <div className="drawer__foot">
              <CartSummary items={items} />
              <Link href="/carrito" className="drawer__full" onClick={cart.close}>
                Ver carrito completo
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
