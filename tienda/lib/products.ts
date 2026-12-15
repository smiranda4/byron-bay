import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { SIZES, type Product, type ProductType, type Size } from './catalog';
import { EXAMPLE_PRODUCTS } from './catalog-example';
import { supabaseConfigured, supabasePublic } from './supabase';

// Lee los productos de Supabase. Sin Supabase configurado usa los datos de
// ejemplo, así la tienda se puede probar sin cuenta.

type VariantRow = { size: string; stock: number };
type ColorRow = { slug: string; name: string; hex: string; image: string; position: number; variants: VariantRow[] };
type ProductRow = {
  slug: string;
  type: ProductType;
  name: string;
  short_name: string;
  price: number;
  description: string;
  details: { label: string; value: string }[];
  badge: string | null;
  product_colors: ColorRow[];
};

const SELECT = `slug, type, name, short_name, price, description, details, badge,
  product_colors (slug, name, hex, image, position, variants (size, stock))`;

function toProduct(row: ProductRow): Product {
  return {
    slug: row.slug,
    type: row.type,
    name: row.name,
    shortName: row.short_name,
    price: row.price,
    description: row.description,
    details: row.details,
    badge: row.badge ?? undefined,
    colors: [...row.product_colors]
      .sort((a, b) => a.position - b.position)
      .map((c) => {
        const stock = Object.fromEntries(SIZES.map((s) => [s, 0])) as Record<Size, number>;
        for (const v of c.variants) if ((SIZES as readonly string[]).includes(v.size)) stock[v.size as Size] = v.stock;
        return { slug: c.slug, name: c.name, hex: c.hex, image: c.image, stock };
      }),
  };
}

/** Todos los productos activos, en el orden del admin. Se guardan un minuto. */
async function loadProducts(): Promise<Product[]> {
  'use cache';
  // Etiqueta para refrescar el catálogo al instante cuando cambie el stock
  // (revalidateTag('catalogo') desde el admin o al confirmar un pago).
  cacheTag('catalogo');
  cacheLife('minutes');

  if (!supabaseConfigured) return EXAMPLE_PRODUCTS;

  const { data, error } = await supabasePublic()
    .from('products')
    .select(SELECT)
    .eq('active', true)
    .order('position');
  if (error) throw new Error(`No se pudo leer el catálogo: ${error.message}`);
  return (data as unknown as ProductRow[]).map(toProduct).filter((p) => p.colors.length > 0);
}

export async function getProducts(filter?: { type?: ProductType }): Promise<Product[]> {
  const products = await loadProducts();
  return products.filter((p) => !filter?.type || p.type === filter.type);
}

export async function getProduct(slug: string): Promise<Product | undefined> {
  const cached = (await loadProducts()).find((p) => p.slug === slug);
  if (cached || !supabaseConfigured || !/^[a-z0-9-]{1,80}$/.test(slug)) return cached;
  // Un producto recién creado en el admin puede no estar todavía en la copia
  // guardada del catálogo: se busca directo antes de responder "no existe".
  const { data, error } = await supabasePublic().from('products').select(SELECT).eq('slug', slug).eq('active', true).maybeSingle();
  if (error || !data) return undefined;
  const product = toProduct(data as unknown as ProductRow);
  return product.colors.length > 0 ? product : undefined;
}
