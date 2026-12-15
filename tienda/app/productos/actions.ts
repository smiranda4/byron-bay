'use server';

import { EMAIL_RE } from '@/lib/form';
import { subscribeStockAlert } from '@/lib/stock-alerts';
import { allow, TOO_MANY } from '@/lib/rate-limit';
import { supabaseConfigured } from '@/lib/supabase';

export type StockAlertState = { ok?: boolean; error?: string };

export async function stockAlertAction(variantId: string, email: string): Promise<StockAlertState> {
  const clean = email.trim().toLowerCase().slice(0, 160);
  if (!EMAIL_RE.test(clean)) return { error: 'Revisá el email.' };
  if (typeof variantId !== 'string' || variantId.length > 200) return { error: 'Elegí un talle.' };
  if (!supabaseConfigured || !process.env.SUPABASE_SECRET_KEY) return { error: 'Los avisos todavía no están disponibles. Escribinos por WhatsApp.' };
  if (!(await allow('avisoStock'))) return { error: TOO_MANY };
  try {
    const result = await subscribeStockAlert(variantId, clean);
    if (result === 'hay_stock') return { error: 'Ese talle ya tiene stock: recargá la página.' };
    if (result === 'no_existe') return { error: 'Ese producto ya no está disponible.' };
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { error: 'No pudimos anotarte. Probá de nuevo en un rato.' };
  }
}
