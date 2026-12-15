'use server';

import { redirect } from 'next/navigation';
import { checkCoupon, type CouponCheck } from '@/lib/coupons';
import { subscribe } from '@/lib/newsletter';
import { sendOrderEmail } from '@/lib/order-emails';
import { formText as text } from '@/lib/form';
import { CartProblem, createOrder, validateCheckout, type CheckoutInput, type FieldErrors } from '@/lib/orders';
import type { ShippingMethod } from '@/lib/shipping';
import { allow, isBot, TOO_MANY } from '@/lib/rate-limit';
import { supabaseConfigured } from '@/lib/supabase';

export type CheckoutState = {
  errors?: FieldErrors;
  message?: string;
  whatsapp?: boolean;
  /** Lo que escribió el cliente, para no borrarle el formulario si hay un error. */
  values?: Record<string, string>;
};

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
    coupon: text(formData, 'coupon', 40),
    lines,
  };

  const values: Record<string, string> = Object.fromEntries(
    Object.entries(input).flatMap(([k, v]) => (typeof v === 'string' ? [[k, v]] : [])),
  );
  if (formData.get('newsletter') === 'on') values.newsletter = 'on';

  const errors = validateCheckout(input);
  if (Object.keys(errors).length > 0) return { errors, values };
  if (isBot(formData)) return { message: 'No pudimos guardar tu pedido. Escribinos por WhatsApp.', whatsapp: true, values };

  if (!supabaseConfigured || !process.env.SUPABASE_SECRET_KEY) {
    return {
      message: 'Todavía no estamos recibiendo pedidos por la web. Mandanos tu pedido por WhatsApp y lo coordinamos.',
      whatsapp: true,
      values,
    };
  }

  if (!(await allow('pedido'))) return { message: TOO_MANY, values };

  let orderId: string;
  try {
    orderId = (await createOrder(input)).id;
  } catch (error) {
    if (error instanceof CartProblem) return { message: error.message, values };
    console.error(error);
    return { message: 'No pudimos guardar tu pedido. Probá de nuevo en un rato o escribinos por WhatsApp.', whatsapp: true, values };
  }
  sendOrderEmail(orderId, 'recibido');
  if (formData.get('newsletter') === 'on') {
    // Si falla, el pedido ya está hecho: solo se registra el error.
    await subscribe(input.email, 'checkout').catch((error) => console.error(error));
  }
  redirect(`/pedido/${orderId}`);
}

/**
 * Muestra el descuento antes de confirmar. Usa el subtotal del carrito solo
 * para la vista previa: al confirmar se recalcula con los precios de la base.
 */
export async function applyCoupon(code: string, subtotal: number, email: string): Promise<CouponCheck> {
  if (!code.trim()) return { ok: false, message: 'Escribí el código del cupón.' };
  if (!supabaseConfigured || !process.env.SUPABASE_SECRET_KEY)
    return { ok: false, message: 'Los cupones todavía no están disponibles en la web.' };
  if (!(await allow('cupon'))) return { ok: false, message: TOO_MANY };
  try {
    return await checkCoupon(code.slice(0, 40), Math.max(0, Math.floor(subtotal) || 0), email.trim().slice(0, 160) || undefined);
  } catch (error) {
    console.error(error);
    return { ok: false, message: 'No pudimos revisar el cupón. Probá de nuevo en un rato.' };
  }
}
