'use client';

import Script from 'next/script';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { GA_ID, META_PIXEL_ID, analyticsConfigured, setConsent, useConsent } from '@/lib/analytics';

/** Carga GA4 y el píxel de Meta tras el consentimiento, y cuenta cada página vista. */
export default function Analytics() {
  const consent = useConsent();
  const pathname = usePathname();
  const search = useSearchParams().toString();
  const on = consent === 'si';
  // La primera página la cuentan los scripts al cargar; acá van las siguientes.
  const first = useRef(true);

  useEffect(() => {
    if (!on) return;
    if (first.current) {
      first.current = false;
      return;
    }
    // El admin no se mide.
    if (pathname.startsWith('/admin')) return;
    const url = pathname + (search ? `?${search}` : '');
    window.gtag?.('event', 'page_view', { page_location: window.location.origin + url, page_title: document.title });
    window.fbq?.('track', 'PageView');
  }, [on, pathname, search]);

  if (!analyticsConfigured || pathname.startsWith('/admin')) return null;
  if (consent === null) return <CookieBanner />;
  if (!on) return null;

  return (
    <>
      {GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`} strategy="afterInteractive" />
          <Script id="ga-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',${JSON.stringify(GA_ID)},{send_page_view:false});gtag('event','page_view');`}
          </Script>
        </>
      )}
      {META_PIXEL_ID && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${JSON.stringify(META_PIXEL_ID)});fbq('track','PageView');`}
        </Script>
      )}
    </>
  );
}

function CookieBanner() {
  return (
    <div className="cookie-banner" role="region" aria-label="Aviso de cookies">
      <p>
        Usamos cookies para saber cómo se usa la tienda y mostrar mejores anuncios en Instagram. ¿Nos dejás? Más info en{' '}
        <a href="/privacidad">privacidad</a>.
      </p>
      <div className="cookie-banner__actions">
        <button type="button" className="btn btn--outline" onClick={() => setConsent('no')}>
          No, gracias
        </button>
        <button type="button" className="btn btn--dark" onClick={() => setConsent('si')}>
          Aceptar
        </button>
      </div>
    </div>
  );
}
