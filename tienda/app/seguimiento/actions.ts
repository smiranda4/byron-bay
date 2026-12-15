'use server';

import { redirect } from 'next/navigation';
import { EMAIL_RE, formText as text } from '@/lib/form';
import { findOrderId } from '@/lib/orders';
import { allow, isBot, TOO_MANY } from '@/lib/rate-limit';
import { supabaseConfigured } from '@/lib/supabase';

export type TrackState = { error?: string; values?: { order: string; email: string } };

export async function trackOrder(_prev: TrackState, formData: FormData): Promise<TrackState> {
  const values = { order: text(formData, 'order', 20), email: text(formData, 'email', 160).toLowerCase() };
  const number = Number(values.order.replace(/\D/g, ''));
  if (!Number.isSafeInteger(number) || number <= 0) return { error: 'Escribí el número de pedido, por ejemplo BB-1001.', values };
  if (!EMAIL_RE.test(values.email)) return { error: 'Revisá el email.', values };
  if (!supabaseConfigured || !process.env.SUPABASE_SECRET_KEY) return { error: 'Todavía no podemos buscar pedidos por la web. Escribinos por WhatsApp.', values };

  if (isBot(formData) || !(await allow('seguimiento'))) return { error: TOO_MANY, values };

  let id: string | null;
  try {
    id = await findOrderId(number, values.email);
  } catch (error) {
    console.error(error);
    return { error: 'No pudimos buscar el pedido. Probá de nuevo en un rato.', values };
  }
  // Mismo mensaje si no existe o si el email no coincide: no revela pedidos ajenos.
  if (!id) return { error: 'No encontramos un pedido con ese número y ese email.', values };
  redirect(`/pedido/${id}`);
}
