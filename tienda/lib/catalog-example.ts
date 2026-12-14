import type { Product } from './catalog';

// Datos de ejemplo: la tienda los usa cuando Supabase no está configurado
// (por ejemplo, al probarla en tu compu sin variables de entorno). Son los
// mismos que carga supabase/seed.sql.

// EJEMPLO: precios y stock inventados para poder probar el carrito.
// Se reemplazan por los reales desde el admin.
export const EXAMPLE_PRODUCTS: Product[] = [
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
