// Datos de contacto y redes: completar con los reales.
export const SITE = {
  name: 'Byron Bay',
  instagram: 'https://www.instagram.com/byronbay.uy/',
  instagramHandle: '@byronbay.uy',
  /** Formato internacional sin "+", ej. "59899123456". Vacío = se usa Instagram. */
  whatsappNumber: '',
  whatsappText: 'Hola! Quería hacer un pedido.',
};

/**
 * Cobro con Mercado Pago. Mientras esté en false, la web no promete cuotas
 * ni pago con tarjeta: el pago se coordina por WhatsApp después del pedido.
 * Pasarlo a true cuando Mercado Pago esté conectado.
 */
export const MERCADO_PAGO = false;

export function whatsappUrl(text: string = SITE.whatsappText): string {
  if (!SITE.whatsappNumber) return SITE.instagram;
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

/**
 * Datos del comercio para las páginas legales. La ley pide un domicilio
 * físico (no alcanza una casilla de correo). Lo que dice "COMPLETAR" se ve
 * resaltado en la web hasta que se reemplace.
 */
export const BUSINESS = {
  legalName: 'COMPLETAR: nombre o razón social',
  rut: 'COMPLETAR: RUT',
  address: 'COMPLETAR: domicilio físico',
  email: 'COMPLETAR: email de contacto',
};

/** Testimonios de la portada. Copiá textos reales de clientes (con su permiso). */
export const TESTIMONIALS: { quote: string; author: string }[] = [
  {
    quote: 'Muy buena calidad, cómodo. Se nota que es un producto de buena calidad y llegó todo impecable.',
    author: 'Cliente Byron Bay',
  },
];

/** Dirección pública de la tienda, para los links al compartir y el sitemap. */
export function siteUrl(): string {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  // En Vercel se completa sola con el dominio de producción.
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return 'http://localhost:3000';
}
