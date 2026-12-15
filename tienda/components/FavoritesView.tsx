'use client';

import Link from 'next/link';
import ProductCard from './ProductCard';
import type { Product } from '@/lib/catalog';
import { favoriteKey, useFavorites } from '@/lib/favorites';

export default function FavoritesView({ products }: { products: Product[] }) {
  const favs = useFavorites();
  const cards = favs.flatMap((key) => {
    for (const product of products)
      for (const color of product.colors) if (favoriteKey(product.slug, color.slug) === key) return [{ product, color }];
    return [];
  });

  if (cards.length === 0)
    return (
      <p className="collection__empty">
        Todavía no guardaste nada. Tocá el corazón de un producto para tenerlo acá. <Link href="/productos">Ver la colección</Link>
      </p>
    );

  return (
    <div className="products">
      {cards.map(({ product, color }) => (
        <ProductCard key={`${product.slug}-${color.slug}`} product={product} initialColor={color.slug} showSwatches={false} />
      ))}
    </div>
  );
}
