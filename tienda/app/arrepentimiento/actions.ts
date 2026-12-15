'use server';

import { supabaseConfigured } from '@/lib/supabase';
import { createWithdrawal } from '@/lib/withdrawals';

export type WithdrawalState = {
  error?: string;
  whatsapp?: boolean;
  done?: { code: string; date: string };
  values?: Record<string, string>;
};

function text(formData: FormData, key: string, max: number): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

const dateFormat = new Intl.DateTimeFormat('es-UY', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Montevideo' });

export async function requestWithdrawal(_prev: WithdrawalState, formData: FormData): Promise<WithdrawalState> {
  const values = {
    name: text(formData, 'name', 120),
    email: text(formData, 'email', 160).toLowerCase(),
    phone: text(formData, 'phone', 40),
    order: text(formData, 'order', 20),
    reason: text(formData, 'reason', 1000),
  };
  if (values.name.length < 3) return { error: 'Escribí tu nombre y apellido.', values };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) return { error: 'Revisá el email.', values };
  const digits = values.order.replace(/\D/g, '');
  const orderNumber = digits ? Number(digits) : null;

  if (!supabaseConfigured || !process.env.SUPABASE_SECRET_KEY) return { whatsapp: true, values };

  try {
    const saved = await createWithdrawal({ name: values.name, email: values.email, phone: values.phone, orderNumber, reason: values.reason });
    return { done: { code: saved.id.slice(0, 8).toUpperCase(), date: dateFormat.format(new Date(saved.created_at)) } };
  } catch (error) {
    console.error(error);
    return { error: 'No pudimos guardarlo. Probá de nuevo o avisanos por WhatsApp.', whatsapp: true, values };
  }
}
