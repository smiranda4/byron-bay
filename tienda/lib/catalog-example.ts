import type { Category, Product } from './catalog';

// Datos de ejemplo: la tienda los usa cuando Supabase no está configurado
// (por ejemplo, al probarla en tu compu sin variables de entorno). Son los
// mismos que carga supabase/seed.sql.

// EJEMPLO: precios y stock inventados para poder probar el carrito.
// Se reemplazan por los reales desde el admin.
// Las mismas categorías que crea la migración 0009. Medidas en cm, prenda en plano.
export const EXAMPLE_CATEGORIES: Category[] = [
  {
    slug: 'buzo',
    name: 'Buzo / Crew neck',
    plural: 'Buzos',
    sizes: ['S', 'M'],
    chart: [
      { label: 'Ancho', values: { S: 59, M: 61 } },
      { label: 'Largo total', values: { S: 67, M: 70 } },
      { label: 'Largo manga', values: { S: 74, M: 79 } },
      { label: 'Hombros', values: { S: 20, M: 22 } },
    ],
  },
  {
    slug: 'canguro',
    name: 'Hoodie / Canguro',
    plural: 'Hoodies',
    sizes: ['S', 'M'],
    chart: [
      { label: 'Ancho', values: { S: 58, M: 62 } },
      { label: 'Largo total', values: { S: 68, M: 70 } },
      { label: 'Largo manga', values: { S: 72, M: 70 } },
      { label: 'Hombros', values: { S: 19, M: 19 } },
    ],
  },
];

export const EXAMPLE_PRODUCTS: Product[] = [
  {
    slug: 'hoodie-canguro',
    type: 'canguro',
    name: 'Hoodie / Canguro',
    shortName: 'Canguro',
    price: 2890,
    sizes: ['S', 'M'],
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
      { slug: 'negro', name: 'Negro', hex: '#161412', image: '/img/hoodie-negro.jpg', images: ['/img/hoodie-negro.jpg', '/img/detalles-hoodie.jpg'], stock: { S: 6, M: 4 } },
      { slug: 'cacao', name: 'Cacao', hex: '#6B4A33', image: '/img/hoodie-cacao.jpg', images: ['/img/hoodie-cacao.jpg'], stock: { S: 5, M: 3 } },
      { slug: 'gris', name: 'Gris', hex: '#A3A09A', image: '/img/hoodie-gris.jpg', images: ['/img/hoodie-gris.jpg'], stock: { S: 2, M: 0 } },
    ],
  },
  {
    slug: 'buzo-crew-neck',
    type: 'buzo',
    name: 'Buzo / Crew neck',
    shortName: 'Buzo',
    price: 2490,
    sizes: ['S', 'M'],
    description:
      'El buzo de cuello redondo, oversize y unisex, con el logo bordado en el pecho. El básico que combina con todo.',
    details: [
      { label: 'Corte', value: 'Oversize, unisex' },
      { label: 'Cuello', value: 'Redondo (crew neck)' },
      { label: 'Logo', value: 'Bordado en el pecho' },
    ],
    colors: [
      { slug: 'beige', name: 'Beige', hex: '#E6DACB', image: '/img/crew-beige.jpg', images: ['/img/crew-beige.jpg', '/img/detalles-crew.jpg'], stock: { S: 5, M: 5 } },
      { slug: 'cacao', name: 'Cacao', hex: '#6B4A33', image: '/img/crew-cacao.jpg', images: ['/img/crew-cacao.jpg'], stock: { S: 3, M: 4 } },
      { slug: 'gris', name: 'Gris', hex: '#A3A09A', image: '/img/crew-gris.jpg', images: ['/img/crew-gris.jpg'], stock: { S: 4, M: 2 } },
      { slug: 'negro', name: 'Negro', hex: '#161412', image: '/img/crew-negro.jpg', images: ['/img/crew-negro.jpg'], stock: { S: 3, M: 3 } },
    ],
  },
];
