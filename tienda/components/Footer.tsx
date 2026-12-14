import Link from 'next/link';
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
        <Link href="/productos?tipo=buzo">Buzo / Crew neck</Link>
        <Link href="/productos?tipo=canguro">Hoodie / Canguro</Link>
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
      </div>
      <div className="footer__col">
        <span className="footer__label">Novedades</span>
        <span>Enterate primero de cada drop siguiéndonos en Instagram.</span>
      </div>
    </footer>
  );
}
