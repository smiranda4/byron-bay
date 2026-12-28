import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { DEFAULT_FREE_SHIPPING_FROM } from './shipping';
import { supabaseAdmin, supabaseConfigured, supabasePublic } from './supabase';

// Ajustes de la tienda que se cambian desde el admin (tabla store_settings).
// Sin Supabase, o si todavía no se corrió la migración 0011, usa los de
// lib/shipping.ts para no romper la tienda.

export type StoreSettings = { freeShippingFrom: number };

const DEFAULTS: StoreSettings = { freeShippingFrom: DEFAULT_FREE_SHIPPING_FROM };

/** Se guardan unos minutos; el admin los refresca al instante con updateTag('ajustes'). */
export async function getSettings(): Promise<StoreSettings> {
  'use cache';
  cacheTag('ajustes');
  cacheLife('minutes');

  if (!supabaseConfigured) return DEFAULTS;
  const { data, error } = await supabasePublic().from('store_settings').select('free_shipping_from').maybeSingle();
  if (error || !data) {
    if (error) console.error(`Ajustes de ejemplo (falta la migración 0011?): ${error.message}`);
    return DEFAULTS;
  }
  return { freeShippingFrom: data.free_shipping_from };
}

/** Solo desde el admin, después de requireAdmin(). */
export async function saveSettings(settings: StoreSettings): Promise<void> {
  const { error } = await supabaseAdmin()
    .from('store_settings')
    .upsert({ id: true, free_shipping_from: settings.freeShippingFrom, updated_at: new Date().toISOString() });
  if (error) throw new Error(`No se pudieron guardar los ajustes (¿corriste la migración 0011?): ${error.message}`);
}
