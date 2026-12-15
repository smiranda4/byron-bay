'use client';

import { useEffect } from 'react';
import { track, useConsent, type TrackItem } from '@/lib/analytics';

/**
 * Manda un evento al aparecer (ficha vista, compra). Con "once", lo manda
 * una sola vez por navegador, para no contar dos veces una compra al recargar.
 */
export default function TrackEvent({
  event,
  items,
  value,
  transactionId,
  once,
}: {
  event: 'view_item' | 'begin_checkout' | 'purchase';
  items: TrackItem[];
  value: number;
  transactionId?: string;
  once?: string;
}) {
  const consent = useConsent();
  const key = JSON.stringify(items.map((i) => i.id));
  useEffect(() => {
    if (consent !== 'si') return;
    // Espera a que carguen los scripts.
    const timer = window.setTimeout(() => {
      if (once) {
        try {
          if (window.localStorage.getItem(`bb-ev-${once}`)) return;
          window.localStorage.setItem(`bb-ev-${once}`, '1');
        } catch {
          // Sin storage: se manda igual.
        }
      }
      track(event, { items, value, transactionId });
    }, 600);
    return () => window.clearTimeout(timer);
    // items cambia de referencia en cada render: se compara por sus ids.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [consent, event, key, value, transactionId, once]);
  return null;
}
