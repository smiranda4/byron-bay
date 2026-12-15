import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import JsonLd from '@/components/JsonLd';
import ProductCard from '@/components/ProductCard';
import ProductDetail from '@/components/ProductDetail';
import ProductReviews from '@/components/ProductReviews';
import { relatedCards, type Category, type Product } from '@/lib/catalog';
import { getCategories, getProduct, getProducts } from '@/lib/products';
import { getProductReviews } from '@/lib/reviews';
import { breadcrumbJsonLd, productJsonLd } from '@/lib/structured-data';

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<{ color?: string }>;

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return {};
  return {
    title: product.name,
    description: product.description,
    openGraph: { images: [product.colors[0].image] },
  };
}

export default function ProductPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  // Las fichas de la build salen completas. Un producto nuevo del admin no
  // tiene ficha pregenerada: se muestra este esqueleto mientras se busca.
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <div className="pdp" aria-busy="true">
      <div className="pdp__media">
        <div className="skeleton" style={{ position: 'absolute', inset: 0 }} />
      </div>
      <div className="pdp__info" />
    </div>
  );
}

async function ProductContent({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const sizeGuide = (await getCategories()).find((c) => c.slug === product.type);

  // El color de la URL (?color=) se resuelve por pedido; mientras, se muestra la
  // ficha sin foto para no precargar ni mostrar la foto de otro color.
  return (
    <>
      <ProductStructuredData product={product} />
      <Suspense fallback={<ProductDetail product={product} initialColor={product.colors[0].slug} sizeGuide={sizeGuide} loading />}>
        <WithColor product={product} sizeGuide={sizeGuide} searchParams={searchParams} />
      </Suspense>
    </>
  );
}

/** Precio, stock por color y talle, y estrellas para los resultados de Google. */
async function ProductStructuredData({ product }: { product: Product }) {
  const reviews = await getProductReviews(product.slug);
  return (
    <>
      <JsonLd data={productJsonLd(product, reviews)} />
      <JsonLd data={breadcrumbJsonLd(product)} />
    </>
  );
}

async function WithColor({ product, sizeGuide, searchParams }: { product: Product; sizeGuide?: Category; searchParams: SearchParams }) {
  const { color } = await searchParams;
  const initialColor = product.colors.find((c) => c.slug === color)?.slug ?? product.colors[0].slug;
  const [products, reviews] = await Promise.all([getProducts(), getProductReviews(product.slug)]);
  const related = relatedCards(products, product, initialColor);
  return (
    <>
      <ProductDetail
        key={product.slug}
        product={product}
        initialColor={initialColor}
        sizeGuide={sizeGuide}
        rating={reviews.count ? { average: reviews.average, count: reviews.count } : undefined}
      />
      <ProductReviews data={reviews} />
      {related.length > 0 && (
        <section className="collection related" aria-labelledby="related-title">
          <h2 className="h2" id="related-title">
            También te puede gustar
          </h2>
          <div className="products">
            {related.map(({ product: p, color }) => (
              <ProductCard key={`${p.slug}-${color.slug}`} product={p} initialColor={color.slug} showSwatches={false} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
