import type { Metadata } from 'next';
import FavoritesView from '@/components/FavoritesView';
import { getProducts } from '@/lib/products';

export const metadata: Metadata = { title: 'Favoritos', robots: { index: false } };

export default async function FavoritesPage() {
  const products = await getProducts();
  return (
    <section className="collection collection--page">
      <h1 className="h2">Favoritos</h1>
      <p className="cart-summary__note">Quedan guardados en este navegador.</p>
      <FavoritesView products={products} />
    </section>
  );
}
