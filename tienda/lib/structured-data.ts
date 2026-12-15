import { variantId, type Product, type ProductColor, type Size } from './catalog';
import type { ProductReviews } from './reviews';
import { SITE, siteUrl } from './site';

// Datos para buscadores y redes: la ficha le cuenta a Google precio, stock y
// estrellas (JSON-LD) y el catálogo /catalogo.xml lista cada prenda para
// Instagram, Facebook y Google Shopping. Todo sale de los mismos productos de
// la tienda, así que se actualiza solo al cambiar precios o stock en el admin.

/** "/img/x.jpg" → "https://tienda.com/img/x.jpg". Las fotos de Supabase ya vienen completas. */
export function absoluteUrl(path: string): string {
  return /^https?:\/\//.test(path) ? path : `${siteUrl()}${path.startsWith('/') ? '' : '/'}${path}`;
}

export function productUrl(product: Product, color?: ProductColor): string {
  const url = `${siteUrl()}/productos/${product.slug}`;
  return color ? `${url}?color=${color.slug}` : url;
}

export type Variant = { product: Product; color: ProductColor; size: Size; stock: number };

/** Cada combinación de color y talle es una prenda distinta para Google y Meta. */
export function productVariants(product: Product): Variant[] {
  return product.colors.flatMap((color) => product.sizes.map((size) => ({ product, color, size, stock: color.stock[size] })));
}

export function variantTitle({ product, color, size }: Variant): string {
  return `${product.name} ${color.name} talle ${size}`;
}

/** Para meter el JSON en un <script> sin que un texto pueda cerrarlo. */
export function jsonLdScript(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

/**
 * Ficha de producto con sus variantes (color y talle), según
 * https://developers.google.com/search/docs/appearance/structured-data/product-variants
 * Las estrellas salen solo si hay reseñas aprobadas, que también se ven en la página.
 */
export function productJsonLd(product: Product, reviews: ProductReviews): object {
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ProductGroup',
    name: product.name,
    description: product.description,
    url: productUrl(product),
    image: product.colors.map((c) => absoluteUrl(c.image)),
    brand: { '@type': 'Brand', name: SITE.name },
    productGroupID: product.slug,
    variesBy: ['https://schema.org/color', 'https://schema.org/size'],
    hasVariant: productVariants(product).map((v) => ({
      '@type': 'Product',
      sku: variantId(v.product, v.color, v.size),
      name: variantTitle(v),
      image: absoluteUrl(v.color.image),
      color: v.color.name,
      size: v.size,
      offers: {
        '@type': 'Offer',
        url: productUrl(product, v.color),
        price: product.price,
        priceCurrency: 'UYU',
        availability: v.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        itemCondition: 'https://schema.org/NewCondition',
      },
    })),
  };
  if (reviews.count > 0) {
    data.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Math.round(reviews.average * 10) / 10,
      reviewCount: reviews.count,
      bestRating: 5,
      worstRating: 1,
    };
    data.review = reviews.reviews.slice(0, 10).map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.author_name },
      datePublished: r.created_at.slice(0, 10),
      reviewBody: r.body,
      reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
    }));
  }
  return data;
}

/** Migas "Inicio › Productos › Hoodie", que Google muestra en vez de la dirección. */
export function breadcrumbJsonLd(product: Product): object {
  const items = [
    { name: 'Inicio', url: siteUrl() },
    { name: 'Productos', url: `${siteUrl()}/productos` },
    { name: product.name, url: productUrl(product) },
  ];
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
  };
}

/** La marca, para la portada: nombre, logo e Instagram. */
export function organizationJsonLd(): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE.name,
    url: siteUrl(),
    logo: absoluteUrl('/icon.png'),
    sameAs: [SITE.instagram],
  };
}
