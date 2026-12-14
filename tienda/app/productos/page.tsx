import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import ProductCard from '@/components/ProductCard';
import { productCards, type ProductType } from '@/lib/catalog';
import { getProducts } from '@/lib/products';

export const metadata: Metadata = {
  title: 'Colección',
  description: 'Buzos y canguros oversize unisex con el logo bordado.',
};

type SearchParams = Promise<{ tipo?: string; q?: string }>;

const FILTERS: { type?: ProductType; label: string }[] = [
  { label: 'Todo' },
  { type: 'buzo', label: 'Buzo / Crew neck' },
  { type: 'canguro', label: 'Hoodie / Canguro' },
];

export default function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <section className="collection collection--page">
      <Suspense fallback={<CatalogFallback />}>
        <Catalog searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

// Lee los filtros de la URL; se resuelve en cada pedido.
async function Catalog({ searchParams }: { searchParams: SearchParams }) {
  const { tipo, q } = await searchParams;
  const type = tipo === 'buzo' || tipo === 'canguro' ? tipo : undefined;
  const cards = productCards(await getProducts({ type }), q);

  return (
    <>
      <div className="collection__head">
        <h1 className="h2">{type === 'buzo' ? 'Buzos' : type === 'canguro' ? 'Hoodies' : 'La colección'}</h1>
        <div className="filters">
          {FILTERS.map((f) => {
            const params = new URLSearchParams();
            if (f.type) params.set('tipo', f.type);
            if (q) params.set('q', q);
            const qs = params.toString();
            return (
              <Link key={f.label} href={`/productos${qs ? `?${qs}` : ''}`} className={`chip${f.type === type ? ' is-active' : ''}`}>
                {f.label}
              </Link>
            );
          })}
        </div>
      </div>

      <form className="search" action="/productos" role="search">
        {type && <input type="hidden" name="tipo" value={type} />}
        <label className="visually-hidden" htmlFor="q">
          Buscar
        </label>
        <input id="q" name="q" type="search" placeholder="Buscar por color o prenda" defaultValue={q} />
        <button type="submit">Buscar</button>
      </form>

      {cards.length === 0 ? (
        <p className="collection__empty">
          No encontramos productos para “{q}”. <Link href="/productos">Ver toda la colección</Link>
        </p>
      ) : (
        <div className="products">
          {cards.map(({ product, color }, i) => (
            <ProductCard
              key={`${product.slug}-${color.slug}`}
              product={product}
              initialColor={color.slug}
              showSwatches={false}
              priority={i < 4}
            />
          ))}
        </div>
      )}
    </>
  );
}

function CatalogFallback() {
  return (
    <>
      <div className="collection__head">
        <h1 className="h2">La colección</h1>
      </div>
      <div className="products" aria-busy="true">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="product">
            <div className="product__media skeleton" />
          </div>
        ))}
      </div>
    </>
  );
}
