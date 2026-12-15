'use client';

import { favoriteKey, toggleFavorite, useFavorites } from '@/lib/favorites';

/** Corazón para guardar un producto en un color. */
export default function FavoriteButton({ productSlug, colorSlug, name, className = '' }: { productSlug: string; colorSlug: string; name: string; className?: string }) {
  const key = favoriteKey(productSlug, colorSlug);
  const on = useFavorites().includes(key);
  return (
    <button
      type="button"
      className={`fav${on ? ' is-on' : ''} ${className}`}
      aria-pressed={on}
      aria-label={on ? `Quitar ${name} de favoritos` : `Guardar ${name} en favoritos`}
      onClick={(e) => {
        e.preventDefault();
        toggleFavorite(key);
      }}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path
          d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2 0 3.6 1.2 4.6 2.8h1c1-1.6 2.6-2.8 4.6-2.8 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"
          fill={on ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
