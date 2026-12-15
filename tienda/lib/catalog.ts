// Tipos y funciones del catálogo que sirven en el servidor y en el navegador.
// Los productos se leen en lib/products.ts (Supabase o datos de ejemplo).

export const SIZES = ['S', 'M'] as const;
export type Size = (typeof SIZES)[number];

export type ProductType = 'buzo' | 'canguro';

/**
 * Nombre de cada tipo de prenda en la tienda. El menú "Pilchas" del header y los
 * filtros de la colección salen de acá: para sumar remeras alcanza con agregar
 * el tipo arriba y una línea en esta lista.
 */
export const PRODUCT_TYPES: { type: ProductType; plural: string; label: string }[] = [
  { type: 'buzo', plural: 'Buzos', label: 'Buzo / Crew neck' },
  { type: 'canguro', plural: 'Hoodies', label: 'Hoodie / Canguro' },
];

export function isProductType(value: unknown): value is ProductType {
  return PRODUCT_TYPES.some((t) => t.type === value);
}

/** Una categoría del menú: un tipo de prenda que hoy tiene productos a la venta. */
export type MenuCategory = { type: ProductType; label: string; image: string; models: number };

export type ProductColor = {
  slug: string;
  name: string;
  hex: string;
  image: string;
  stock: Record<Size, number>;
};

export type Product = {
  slug: string;
  type: ProductType;
  name: string;
  shortName: string;
  /** Precio en pesos uruguayos, IVA incluido. */
  price: number;
  description: string;
  details: { label: string; value: string }[];
  colors: ProductColor[];
  badge?: string;
};

export type SizeChart = Record<Size, { ancho: number; largo: number; manga: number; hombros: number }>;

// Medidas en cm, prenda en plano. Pendiente confirmar hombros y la manga del
// canguro M (ver project/CLAUDE.md).
export const SIZE_CHARTS: Record<ProductType, SizeChart> = {
  buzo: {
    S: { ancho: 59, largo: 67, manga: 74, hombros: 20 },
    M: { ancho: 61, largo: 70, manga: 79, hombros: 22 },
  },
  canguro: {
    S: { ancho: 58, largo: 68, manga: 72, hombros: 19 },
    M: { ancho: 62, largo: 70, manga: 70, hombros: 19 },
  },
};

/** Una tarjeta por color, filtrada por texto (nombre del producto o del color). */
export function productCards(products: Product[], q?: string): { product: Product; color: ProductColor }[] {
  const words = (q ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  return products.flatMap((product) =>
    product.colors
      .filter((color) => {
        const text = `${product.name} ${product.shortName} ${color.name}`.toLowerCase();
        return words.every((w) => text.includes(w));
      })
      .map((color) => ({ product, color })),
  );
}

export function totalStock(color: ProductColor): number {
  return SIZES.reduce((sum, size) => sum + color.stock[size], 0);
}

export function variantId(product: Product, color: ProductColor, size: Size): string {
  return `${product.slug}:${color.slug}:${size}`;
}

/**
 * "También te puede gustar": primero los otros productos y después los
 * otros colores del mismo, con stock antes que agotados.
 */
export function relatedCards(products: Product[], current: Product, currentColor: string, limit = 4): { product: Product; color: ProductColor }[] {
  const cards = productCards(products).filter((c) => !(c.product.slug === current.slug && c.color.slug === currentColor));
  const score = (c: { product: Product; color: ProductColor }) =>
    (c.product.slug === current.slug ? 2 : 0) + (totalStock(c.color) === 0 ? 1 : 0);
  // Una tarjeta por cada otro producto, después los demás colores de los
  // otros productos y al final los otros colores del mismo.
  const seen = new Set<string>();
  const sorted = [...cards].sort((a, b) => score(a) - score(b));
  const others = sorted.filter((c) => c.product.slug !== current.slug);
  const first = others.filter((c) => (seen.has(c.product.slug) ? false : (seen.add(c.product.slug), true)));
  const rest = sorted.filter((c) => !first.includes(c));
  return [...first, ...rest].slice(0, limit);
}
