'use client';

import { usePathname } from 'next/navigation';
import { SITE, whatsappUrl } from '@/lib/site';

// En la ficha, el carrito y el checkout el botón fijo tapaba "Agregar al carrito" en el
// celular; ahí ya hay un botón principal, así que no se muestra.
const HIDDEN_ON = [/^\/productos\/[^/]+$/, /^\/carrito$/, /^\/checkout$/];

export default function WhatsAppButton() {
  const pathname = usePathname();
  if (HIDDEN_ON.some((re) => re.test(pathname))) return null;
  return (
    <a className="wa-sticky" href={whatsappUrl()} target="_blank" rel="noopener">
      {SITE.whatsappNumber ? 'Pedir por WhatsApp' : 'Pedir por Instagram'}
    </a>
  );
}
