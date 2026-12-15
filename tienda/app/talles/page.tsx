import type { Metadata } from 'next';
import SizeGuide from '@/components/SizeGuide';
import { categoriesWithProducts } from '@/lib/catalog';
import { getCategories, getProducts } from '@/lib/products';

export const metadata: Metadata = {
  title: 'Guía de talles',
  description: 'Medidas de cada prenda Byron Bay, talle por talle.',
};

export default async function SizesPage() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return (
    <section className="sizes sizes--page">
      <div className="sizes__intro">
        <p className="eyebrow">Guía de talles · Corte oversize</p>
        <h1 className="h2">Encontrá tu talle</h1>
        <p className="sizes__text">
          Medidas de la prenda apoyada en plano, en centímetros. Medí un buzo que ya tengas y te quede bien, y comparalo
          con la tabla. Si te gusta más al cuerpo, pedí un talle menos.
        </p>
      </div>
      <SizeGuide categories={categoriesWithProducts(categories, products)} />
    </section>
  );
}
