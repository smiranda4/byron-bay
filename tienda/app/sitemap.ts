import type { MetadataRoute } from 'next';
import { getProducts } from '@/lib/products';
import { siteUrl } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const pages = ['', '/productos', '/talles', '/cambios-y-devoluciones', '/privacidad', '/arrepentimiento', '/seguimiento'];
  const products = await getProducts();
  return [
    ...pages.map((p) => ({ url: `${base}${p}` })),
    ...products.map((p) => ({ url: `${base}/productos/${p.slug}` })),
  ];
}
