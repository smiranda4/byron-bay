'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import ProductCard from './ProductCard';
import type { Category, Product } from '@/lib/catalog';

type Card = { product: Product; colorSlug: string };

/**
 * "La colección" de la portada: un carrusel con todas las prendas a la venta
 * (una tarjeta por color). Los botones filtran ahí mismo; en la compu se pasa
 * con flechas y en el celular deslizando con el dedo.
 */
export default function HomeCollection({ cards, categories }: { cards: Card[]; categories: Pick<Category, 'slug' | 'name'>[] }) {
  const [type, setType] = useState<string | undefined>();
  const trackRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const visible = type ? cards.filter((c) => c.product.type === type) : cards;

  const updateEdges = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    setEdges({ start: track.scrollLeft <= 4, end: track.scrollLeft + track.clientWidth >= track.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollTo({ left: 0 });
    updateEdges();
    const observer = new ResizeObserver(updateEdges);
    observer.observe(track);
    return () => observer.disconnect();
  }, [type, updateEdges]);

  function move(direction: 1 | -1) {
    const track = trackRef.current;
    if (!track) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollBy({ left: direction * track.clientWidth * 0.9, behavior: reduce ? 'auto' : 'smooth' });
  }

  return (
    <section className="collection" id="coleccion" aria-labelledby="coleccion-title">
      <div className="collection__head">
        <h2 className="h2" id="coleccion-title">
          La colección
        </h2>
        {categories.length > 1 && (
          <div className="filters" role="group" aria-label="Filtrar por prenda">
            {[{ slug: undefined, name: 'Todo' }, ...categories].map((c) => (
              <button
                key={c.slug ?? 'todo'}
                type="button"
                className={`chip${c.slug === type ? ' is-active' : ''}`}
                aria-pressed={c.slug === type}
                onClick={() => setType(c.slug)}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="carousel">
        <div className="carousel__track" ref={trackRef} onScroll={updateEdges} tabIndex={-1}>
          {visible.map(({ product, colorSlug }, i) => (
            <div className="carousel__item" key={`${product.slug}-${colorSlug}`}>
              <ProductCard product={product} initialColor={colorSlug} showSwatches={false} priority={i < 2} />
            </div>
          ))}
        </div>
        {!(edges.start && edges.end) && (
          <div className="carousel__arrows">
            <button type="button" className="carousel__arrow" aria-label="Ver anteriores" disabled={edges.start} onClick={() => move(-1)}>
              ←
            </button>
            <button type="button" className="carousel__arrow" aria-label="Ver más" disabled={edges.end} onClick={() => move(1)}>
              →
            </button>
          </div>
        )}
      </div>

      <Link className="btn btn--outline collection__all" href={type ? `/productos?tipo=${type}` : '/productos'}>
        Ver toda la colección
      </Link>
    </section>
  );
}
