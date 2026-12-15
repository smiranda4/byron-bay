// Tipos y funciones del catálogo que sirven en el servidor y en el navegador.
// Los productos se leen en lib/products.ts (Supabase o datos de ejemplo).

/** Talles de una categoría nueva si no se eligen otros. */
export const DEFAULT_SIZES = ['S', 'M'];
export type Size = string;

/** Una fila de la guía de talles: "Ancho" con su medida en cm para cada talle. */
export type SizeChartRow = { label: string; values: Record<Size, number | null> };

/**
 * Categoría de prenda (buzos, hoodies, remeras...). Se crean y editan en el
 * admin; el menú "Pilchas", los filtros y la guía de talles salen de acá.
 */
export type Category = {
  slug: string;
  /** "Buzo / Crew neck": para filtros y el pie de página. */
  name: string;
  /** "Buzos": título de la sección y menú "Pilchas". */
  plural: string;
  sizes: Size[];
  chart: SizeChartRow[];
};

/** Una categoría del menú: una que hoy tiene productos a la venta. */
export type MenuCategory = { type: string; label: string; image: string; models: number };

export type ProductColor = {
  slug: string;
  name: string;
  hex: string;
  /** Foto principal: tarjetas, menú, buscadores. */
  image: string;
  /** Todas las fotos de la ficha, la principal primero. */
  images: string[];
  stock: Record<Size, number>;
};

export type Product = {
  slug: string;
  /** Slug de su categoría. */
  type: string;
  name: string;
  shortName: string;
  /** Precio en pesos uruguayos, IVA incluido. */
  price: number;
  description: string;
  details: { label: string; value: string }[];
  /** Talles de su categoría, en orden. */
  sizes: Size[];
  colors: ProductColor[];
  badge?: string;
};

/** Categorías con al menos un producto a la venta, en el orden del admin. */
export function categoriesWithProducts(categories: Category[], products: Product[]): Category[] {
  return categories.filter((c) => products.some((p) => p.type === c.slug));
}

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
  return Object.values(color.stock).reduce((sum, n) => sum + n, 0);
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
