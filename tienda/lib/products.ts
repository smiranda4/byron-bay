import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { DEFAULT_SIZES, type Category, type Product, type SizeChartRow } from './catalog';
import { EXAMPLE_CATEGORIES, EXAMPLE_PRODUCTS } from './catalog-example';
import { supabaseConfigured, supabasePublic } from './supabase';

// Lee los productos de Supabase. Sin Supabase configurado usa los datos de
// ejemplo, así la tienda se puede probar sin cuenta.

type VariantRow = { size: string; stock: number };
// gallery puede faltar si todavía no se corrió la migración 0010.
type ColorRow = { slug: string; name: string; hex: string; image: string; gallery?: string[]; position: number; variants: VariantRow[] };
type ProductRow = {
  slug: string;
  type: string;
  name: string;
  short_name: string;
  price: number;
  description: string;
  details: { label: string; value: string }[];
  badge: string | null;
  product_colors: ColorRow[];
};

const SELECT = `slug, type, name, short_name, price, description, details, badge,
  product_colors (*, variants (size, stock))`;

function toProduct(row: ProductRow, sizes: string[]): Product {
  return {
    slug: row.slug,
    type: row.type,
    name: row.name,
    shortName: row.short_name,
    price: row.price,
    description: row.description,
    details: row.details,
    badge: row.badge ?? undefined,
    sizes,
    colors: [...row.product_colors]
      .sort((a, b) => a.position - b.position)
      .map((c) => {
        // Solo los talles de la categoría: si se saca uno, deja de mostrarse.
        const stock: Record<string, number> = Object.fromEntries(sizes.map((s) => [s, 0]));
        for (const v of c.variants) if (sizes.includes(v.size)) stock[v.size] = v.stock;
        return { slug: c.slug, name: c.name, hex: c.hex, image: c.image, images: [c.image, ...(c.gallery ?? [])], stock };
      }),
  };
}

type CategoryRow = { slug: string; name: string; plural: string; sizes: string[]; size_chart: SizeChartRow[] };

export function toCategory(row: CategoryRow): Category {
  return { slug: row.slug, name: row.name, plural: row.plural, sizes: row.sizes, chart: row.size_chart ?? [] };
}

/**
 * Categorías en el orden del admin. Si la tabla todavía no existe (falta
 * correr la migración 0009), usa las dos de siempre para no romper la tienda.
 */
async function loadCategories(): Promise<Category[]> {
  'use cache';
  cacheTag('catalogo');
  cacheLife('minutes');

  if (!supabaseConfigured) return EXAMPLE_CATEGORIES;
  const { data, error } = await supabasePublic()
    .from('categories')
    .select('slug, name, plural, sizes, size_chart')
    .order('position')
    .order('created_at');
  if (error) {
    console.error(`Categorías de ejemplo (falta la migración 0009?): ${error.message}`);
    return EXAMPLE_CATEGORIES;
  }
  return (data as CategoryRow[]).map(toCategory);
}

export async function getCategories(): Promise<Category[]> {
  return loadCategories();
}

function sizesOf(categories: Category[], type: string): string[] {
  return categories.find((c) => c.slug === type)?.sizes ?? DEFAULT_SIZES;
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
  const categories = await loadCategories();
  return (data as unknown as ProductRow[]).map((row) => toProduct(row, sizesOf(categories, row.type))).filter((p) => p.colors.length > 0);
}

export async function getProducts(filter?: { type?: string }): Promise<Product[]> {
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
  const row = data as unknown as ProductRow;
  const product = toProduct(row, sizesOf(await loadCategories(), row.type));
  return product.colors.length > 0 ? product : undefined;
}
