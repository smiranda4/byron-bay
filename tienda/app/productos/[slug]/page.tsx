import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import ProductDetail from '@/components/ProductDetail';
import type { Product } from '@/lib/catalog';
import { getProduct, getProducts } from '@/lib/products';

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

export default async function ProductPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  // El color de la URL (?color=) se resuelve por pedido; mientras, se muestra la
  // ficha sin foto para no precargar ni mostrar la foto de otro color.
  return (
    <Suspense fallback={<ProductDetail product={product} initialColor={product.colors[0].slug} loading />}>
      <WithColor product={product} searchParams={searchParams} />
    </Suspense>
  );
}

async function WithColor({ product, searchParams }: { product: Product; searchParams: SearchParams }) {
  const { color } = await searchParams;
  const initialColor = product.colors.find((c) => c.slug === color)?.slug ?? product.colors[0].slug;
  return <ProductDetail key={product.slug} product={product} initialColor={initialColor} />;
}
