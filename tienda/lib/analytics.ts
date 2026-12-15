'use client';

import { useSyncExternalStore } from 'react';

// Google Analytics 4 y píxel de Meta. Se cargan solo si están los IDs en
// .env.local y el cliente aceptó las cookies de medición en el aviso.

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';
export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? '';
export const analyticsConfigured = Boolean(GA_ID || META_PIXEL_ID);

type Consent = 'si' | 'no' | null;
const KEY = 'bb-cookies';
const listeners = new Set<() => void>();

function read(): Consent {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === 'si' || value === 'no' ? value : null;
  } catch {
    return null;
  }
}

export function setConsent(value: Consent) {
  try {
    if (value) window.localStorage.setItem(KEY, value);
    else window.localStorage.removeItem(KEY);
  } catch {
    // Sin storage se vuelve a preguntar en la próxima visita.
  }
  listeners.forEach((l) => l());
}

/** null mientras no eligió (o en el servidor, donde no se muestra nada). */
export function useConsent(): Consent | 'cargando' {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => 'cargando',
  );
}

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

export type TrackItem = { id: string; name: string; variant?: string; price: number; qty: number };

/** Nombres de Meta para cada evento de GA4. */
const META_EVENTS: Record<string, string> = {
  view_item: 'ViewContent',
  add_to_cart: 'AddToCart',
  begin_checkout: 'InitiateCheckout',
  purchase: 'Purchase',
};

/**
 * Manda un evento de compra a GA4 y a Meta (si están cargados). Sin
 * consentimiento no hay scripts, así que no hace nada.
 */
export function track(event: keyof typeof META_EVENTS, data: { items: TrackItem[]; value: number; transactionId?: string }) {
  window.gtag?.('event', event, {
    currency: 'UYU',
    value: data.value,
    transaction_id: data.transactionId,
    items: data.items.map((i) => ({ item_id: i.id, item_name: i.name, item_variant: i.variant, price: i.price, quantity: i.qty })),
  });
  window.fbq?.(
    'track',
    META_EVENTS[event],
    {
      currency: 'UYU',
      value: data.value,
      content_type: 'product',
      content_ids: data.items.map((i) => i.id),
      contents: data.items.map((i) => ({ id: i.id, quantity: i.qty })),
      num_items: data.items.reduce((n, i) => n + i.qty, 0),
    },
    // Evita contar dos veces la misma compra en Meta.
    data.transactionId ? { eventID: data.transactionId } : undefined,
  );
}
