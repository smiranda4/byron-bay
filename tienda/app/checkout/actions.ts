'use server';

import { redirect } from 'next/navigation';
import { CartProblem, createOrder, validateCheckout, type CheckoutInput, type FieldErrors } from '@/lib/orders';
import type { ShippingMethod } from '@/lib/shipping';
import { supabaseConfigured } from '@/lib/supabase';

export type CheckoutState = {
  errors?: FieldErrors;
  message?: string;
  whatsapp?: boolean;
  /** Lo que escribió el cliente, para no borrarle el formulario si hay un error. */
  values?: Record<string, string>;
};

function text(formData: FormData, key: string, max = 200): string {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export async function placeOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  let lines: CheckoutInput['lines'] = [];
  try {
    const parsed: unknown = JSON.parse(text(formData, 'lines', 10_000) || '[]');
    if (Array.isArray(parsed)) lines = parsed.map((l) => ({ id: String(l?.id), qty: Number(l?.qty) }));
  } catch {
    // Carrito ilegible: se trata como vacío.
  }

  const input: CheckoutInput = {
    name: text(formData, 'name', 120),
    email: text(formData, 'email', 160).toLowerCase(),
    phone: text(formData, 'phone', 40),
    shippingMethod: text(formData, 'shippingMethod', 20) as ShippingMethod,
    departamento: text(formData, 'departamento', 40),
    city: text(formData, 'city', 80),
    address: text(formData, 'address', 200),
    notes: text(formData, 'notes', 500),
    lines,
  };

  const values = Object.fromEntries(
    Object.entries(input).flatMap(([k, v]) => (typeof v === 'string' ? [[k, v]] : [])),
  );

  const errors = validateCheckout(input);
  if (Object.keys(errors).length > 0) return { errors, values };

  if (!supabaseConfigured || !process.env.SUPABASE_SECRET_KEY) {
    return {
      message: 'Todavía no estamos recibiendo pedidos por la web. Mandanos tu pedido por WhatsApp y lo coordinamos.',
      whatsapp: true,
      values,
    };
  }

  let orderId: string;
  try {
    orderId = (await createOrder(input)).id;
  } catch (error) {
    if (error instanceof CartProblem) return { message: error.message, values };
    console.error(error);
    return { message: 'No pudimos guardar tu pedido. Probá de nuevo en un rato o escribinos por WhatsApp.', whatsapp: true, values };
  }
  redirect(`/pedido/${orderId}`);
}
