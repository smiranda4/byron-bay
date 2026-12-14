'use client';

import Image from 'next/image';
import Link from 'next/link';
import { cart, type CartItem } from '@/lib/cart';
import { formatPrice } from '@/lib/format';

export default function CartLines({ items, onNavigate }: { items: CartItem[]; onNavigate?: () => void }) {
  return (
    <ul className="cart-lines">
      {items.map((item) => (
        <li key={item.id} className="cart-line">
          <Link
            href={`/productos/${item.productSlug}?color=${item.colorSlug}`}
            className="cart-line__media"
            onClick={onNavigate}
          >
            <Image src={item.image} alt="" fill sizes="96px" />
          </Link>
          <div className="cart-line__body">
            <div className="cart-line__top">
              <div>
                <strong>{item.name}</strong>
                <span className="cart-line__meta">
                  {item.colorName} · Talle {item.size}
                </span>
              </div>
              <span className="cart-line__price">{formatPrice(item.price * item.qty)}</span>
            </div>
            <div className="cart-line__actions">
              <div className="qty" aria-label={`Cantidad de ${item.name} ${item.colorName} ${item.size}`}>
                <button type="button" aria-label="Restar uno" onClick={() => cart.setQty(item.id, item.qty - 1)}>
                  −
                </button>
                <span aria-live="polite">{item.qty}</span>
                <button
                  type="button"
                  aria-label="Sumar uno"
                  disabled={item.qty >= item.maxQty}
                  onClick={() => cart.setQty(item.id, item.qty + 1)}
                >
                  +
                </button>
              </div>
              <button type="button" className="link-button" onClick={() => cart.remove(item.id)}>
                Quitar
              </button>
            </div>
            {item.qty >= item.maxQty && <span className="cart-line__note">No hay más stock de este talle.</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}
