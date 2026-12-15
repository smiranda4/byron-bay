'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import FavoriteButton from './FavoriteButton';
import Swatches from './Swatches';
import { formatPrice } from '@/lib/format';
import { totalStock, type Product } from '@/lib/catalog';

export default function ProductCard({
  product,
  initialColor,
  showSwatches = true,
  priority = false,
}: {
  product: Product;
  initialColor?: string;
  showSwatches?: boolean;
  priority?: boolean;
}) {
  const [colorSlug, setColorSlug] = useState(initialColor ?? product.colors[0].slug);
  const color = product.colors.find((c) => c.slug === colorSlug) ?? product.colors[0];
  const soldOut = totalStock(color) === 0;
  const sizes = product.sizes.filter((s) => color.stock[s] > 0);
  const href = `/productos/${product.slug}?color=${color.slug}`;

  return (
    <article className="product product--fav">
      <Link href={href} className="product__media">
        <Image
          src={color.image}
          alt={`${product.name} ${color.name}`}
          fill
          sizes="(max-width: 899px) 50vw, 25vw"
          priority={priority}
        />
        {soldOut ? (
          <span className="product__badge">Agotado</span>
        ) : (
          product.badge && <span className="product__badge">{product.badge}</span>
        )}
      </Link>
      <FavoriteButton productSlug={product.slug} colorSlug={color.slug} name={`${product.name} ${color.name}`} className="product__fav" />
      <div className="product__info">
        <Link href={href} className="product__name">
          <strong>{product.name}</strong>
          <span className="product__variant">{[color.name, ...sizes].join(' · ')}</span>
        </Link>
        <span className="product__price">{formatPrice(product.price)}</span>
      </div>
      {showSwatches && <Swatches colors={product.colors} selected={color.slug} onSelect={setColorSlug} />}
    </article>
  );
}
