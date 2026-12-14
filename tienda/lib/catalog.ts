// Catálogo de ejemplo. En la etapa 2 estos datos pasan a Supabase y se
// cargan desde el panel de admin; las funciones de abajo mantienen la misma
// firma para que las páginas no cambien.

export const SIZES = ['S', 'M'] as const;
export type Size = (typeof SIZES)[number];

export type ProductType = 'buzo' | 'canguro';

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

// EJEMPLO: precios y stock inventados para poder probar el carrito.
// Se reemplazan por los reales desde el admin.
const PRODUCTS: Product[] = [
  {
    slug: 'hoodie-canguro',
    type: 'canguro',
    name: 'Hoodie / Canguro',
    shortName: 'Canguro',
    price: 2890,
    badge: 'Más vendido',
    description:
      'El canguro oversize de Byron Bay: algodón suave, capucha doble tela y el logo bordado tono sobre tono. Para las noches frescas y las mañanas con brisa.',
    details: [
      { label: 'Corte', value: 'Oversize, unisex' },
      { label: 'Capucha', value: 'Doble tela' },
      { label: 'Bolsillo', value: 'Canguro al frente' },
      { label: 'Logo', value: 'Bordado + etiqueta BB' },
    ],
    colors: [
      { slug: 'negro', name: 'Negro', hex: '#161412', image: '/img/hoodie-negro.jpg', stock: { S: 6, M: 4 } },
      { slug: 'cacao', name: 'Cacao', hex: '#6B4A33', image: '/img/hoodie-cacao.jpg', stock: { S: 5, M: 3 } },
      { slug: 'gris', name: 'Gris', hex: '#A3A09A', image: '/img/hoodie-gris.jpg', stock: { S: 2, M: 0 } },
    ],
  },
  {
    slug: 'buzo-crew-neck',
    type: 'buzo',
    name: 'Buzo / Crew neck',
    shortName: 'Buzo',
    price: 2490,
    description:
      'El buzo de cuello redondo, oversize y unisex, con el logo bordado en el pecho. El básico que combina con todo.',
    details: [
      { label: 'Corte', value: 'Oversize, unisex' },
      { label: 'Cuello', value: 'Redondo (crew neck)' },
      { label: 'Logo', value: 'Bordado en el pecho' },
    ],
    colors: [
      { slug: 'beige', name: 'Beige', hex: '#E6DACB', image: '/img/crew-beige.jpg', stock: { S: 5, M: 5 } },
      { slug: 'cacao', name: 'Cacao', hex: '#6B4A33', image: '/img/crew-cacao.jpg', stock: { S: 3, M: 4 } },
      { slug: 'gris', name: 'Gris', hex: '#A3A09A', image: '/img/crew-gris.jpg', stock: { S: 4, M: 2 } },
      { slug: 'negro', name: 'Negro', hex: '#161412', image: '/img/crew-negro.jpg', stock: { S: 3, M: 3 } },
    ],
  },
];

export async function getProducts(filter?: { type?: ProductType }): Promise<Product[]> {
  return PRODUCTS.filter((p) => !filter?.type || p.type === filter.type);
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

export async function getProduct(slug: string): Promise<Product | undefined> {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function totalStock(color: ProductColor): number {
  return SIZES.reduce((sum, size) => sum + color.stock[size], 0);
}

export function variantId(product: Product, color: ProductColor, size: Size): string {
  return `${product.slug}:${color.slug}:${size}`;
}
