import Link from 'next/link';
import NewsletterForm from './NewsletterForm';
import { PRODUCT_TYPES } from '@/lib/catalog';
import { SITE, whatsappUrl } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__brand">
        <span className="footer__logo">Byron Bay</span>
        <span className="footer__meta">Uruguay · Est. 2026</span>
        <a className="footer__social" href={SITE.instagram} target="_blank" rel="noopener">
          Instagram {SITE.instagramHandle}
        </a>
      </div>
      <div className="footer__col">
        <span className="footer__label">Tienda</span>
        {PRODUCT_TYPES.map((t) => (
          <Link key={t.type} href={`/productos?tipo=${t.type}`}>
            {t.label}
          </Link>
        ))}
        <Link href="/talles">Guía de talles</Link>
      </div>
      <div className="footer__col">
        <span className="footer__label">Ayuda</span>
        <a href={whatsappUrl()} target="_blank" rel="noopener">
          WhatsApp
        </a>
        <a href={SITE.instagram} target="_blank" rel="noopener">
          Mensaje por Instagram
        </a>
        <Link href="/seguimiento">Seguir mi pedido</Link>
        <Link href="/cambios-y-devoluciones">Cambios y devoluciones</Link>
        <Link href="/privacidad">Privacidad</Link>
      </div>
      <div className="footer__col">
        <span className="footer__label">Novedades</span>
        <span>Enterate primero de cada drop y de los descuentos.</span>
        <NewsletterForm />
        {/* Obligatorio desde el 1/1/2027: visible y destacado desde la portada. */}
        <Link href="/arrepentimiento" className="footer__withdraw">
          Botón de arrepentimiento
        </Link>
      </div>
    </footer>
  );
}
