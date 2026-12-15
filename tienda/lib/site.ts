// Datos de contacto y redes: completar con los reales.
export const SITE = {
  name: 'Byron Bay',
  instagram: 'https://www.instagram.com/byronbay.uy/',
  instagramHandle: '@byronbay.uy',
  /** Formato internacional sin "+", ej. "59899123456". Vacío = se usa Instagram. */
  whatsappNumber: '',
  whatsappText: 'Hola! Quería hacer un pedido.',
};

export function whatsappUrl(text: string = SITE.whatsappText): string {
  if (!SITE.whatsappNumber) return SITE.instagram;
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
