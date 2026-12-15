'use client';

import { analyticsConfigured, setConsent, useConsent } from '@/lib/analytics';

/** En la página de privacidad: ver y cambiar la elección de cookies. */
export default function CookieChoice() {
  const consent = useConsent();
  if (!analyticsConfigured || consent === 'cargando') return null;
  return (
    <p>
      {consent === 'si' ? 'Aceptaste las cookies de medición.' : consent === 'no' ? 'No aceptaste las cookies de medición.' : 'Todavía no elegiste.'}{' '}
      {consent !== null && (
        <button type="button" className="link-button" onClick={() => setConsent(null)}>
          Cambiar mi elección
        </button>
      )}
    </p>
  );
}
