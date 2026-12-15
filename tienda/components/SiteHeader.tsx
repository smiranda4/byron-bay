import Header from './Header';
import { categoriesWithProducts, type MenuCategory } from '@/lib/catalog';
import { getCategories, getProducts } from '@/lib/products';

// Arma las categorías del menú "Pilchas" con lo que hay cargado en el admin:
// una categoría aparece solo si tiene al menos un producto a la venta.
export default async function SiteHeader() {
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  const menu: MenuCategory[] = categoriesWithProducts(categories, products).map((c) => {
    const ofType = products.filter((p) => p.type === c.slug);
    return { type: c.slug, label: c.plural, image: ofType[0].colors[0].image, models: ofType.length };
  });
  return <Header categories={menu} />;
}
