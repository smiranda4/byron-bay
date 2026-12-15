'use server';

import { EMAIL_RE } from '@/lib/form';
import { subscribe, unsubscribe, validUnsubscribe } from '@/lib/newsletter';
import { allow, isBot, TOO_MANY } from '@/lib/rate-limit';
import { supabaseConfigured } from '@/lib/supabase';

export type NewsletterState = { ok?: boolean; error?: string };

export async function newsletterAction(_prev: NewsletterState, formData: FormData): Promise<NewsletterState> {
  const value = formData.get('email');
  const email = typeof value === 'string' ? value.trim().toLowerCase().slice(0, 160) : '';
  if (!EMAIL_RE.test(email)) return { error: 'Revisá el email.' };
  // Al robot se le contesta como si hubiera salido bien, para que no insista.
  if (isBot(formData)) return { ok: true };
  if (!supabaseConfigured || !process.env.SUPABASE_SECRET_KEY) return { error: 'Todavía no estamos anotando emails. Seguinos en Instagram.' };
  if (!(await allow('newsletter'))) return { error: TOO_MANY };
  try {
    await subscribe(email, 'pie');
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { error: 'No pudimos anotarte. Probá de nuevo en un rato.' };
  }
}

export async function unsubscribeAction(email: string, signature: string): Promise<NewsletterState> {
  if (!validUnsubscribe(email, signature)) return { error: 'El link no es válido.' };
  try {
    await unsubscribe(email);
    return { ok: true };
  } catch (error) {
    console.error(error);
    return { error: 'No pudimos darte de baja. Probá de nuevo en un rato.' };
  }
}
