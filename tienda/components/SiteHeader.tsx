import Header from './Header';
import { PRODUCT_TYPES, type MenuCategory } from '@/lib/catalog';
import { getProducts } from '@/lib/products';

// Arma las categorías del menú "Pilchas" con lo que hay cargado en el admin: un
// tipo de prenda aparece solo si tiene al menos un producto a la venta.
export default async function SiteHeader() {
  const products = await getProducts();
  const categories: MenuCategory[] = PRODUCT_TYPES.flatMap(({ type, plural }) => {
    const ofType = products.filter((p) => p.type === type);
    if (ofType.length === 0) return [];
    return [{ type, label: plural, image: ofType[0].colors[0].image, models: ofType.length }];
  });
  return <Header categories={categories} />;
}
