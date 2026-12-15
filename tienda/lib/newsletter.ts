import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { siteUrl } from './site';
import { supabaseAdmin } from './supabase';

// Suscriptores de la newsletter. Para darse de baja hay un link con una firma,
// así nadie puede dar de baja a otro cambiando el email del link.

export type Subscriber = { email: string; source: string; created_at: string; unsubscribed_at: string | null };

export async function subscribe(email: string, source: 'pie' | 'checkout'): Promise<void> {
  const { error } = await supabaseAdmin()
    .from('newsletter_subscribers')
    .upsert({ email: email.toLowerCase(), source, unsubscribed_at: null }, { onConflict: 'email' });
  if (error) throw new Error(`No se pudo guardar el email: ${error.message}`);
}

function secret(): string {
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!key) throw new Error('Falta SUPABASE_SECRET_KEY');
  return `bb-newsletter:${key}`;
}

function sign(email: string): string {
  return createHmac('sha256', secret()).update(email.toLowerCase()).digest('base64url').slice(0, 32);
}

/** Link para el pie de cada mail de novedades. */
export function unsubscribeUrl(email: string): string {
  return `${siteUrl()}/newsletter/baja?email=${encodeURIComponent(email.toLowerCase())}&firma=${sign(email)}`;
}

export function validUnsubscribe(email: string, signature: string): boolean {
  const a = Buffer.from(sign(email));
  const b = Buffer.from(signature);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function unsubscribe(email: string): Promise<void> {
  const { error } = await supabaseAdmin()
    .from('newsletter_subscribers')
    .update({ unsubscribed_at: new Date().toISOString() })
    .eq('email', email.toLowerCase())
    .is('unsubscribed_at', null);
  if (error) throw new Error(`No se pudo dar de baja: ${error.message}`);
}

export async function listSubscribers(): Promise<Subscriber[]> {
  const rows: Subscriber[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabaseAdmin()
      .from('newsletter_subscribers')
      .select('email, source, created_at, unsubscribed_at')
      .order('created_at', { ascending: false })
      .range(from, from + 999);
    if (error) throw new Error(`No se pudieron leer los suscriptores: ${error.message}`);
    rows.push(...(data as Subscriber[]));
    if (data.length < 1000) return rows;
  }
}
