import 'server-only';
import { formatPrice } from './format';
import { supabaseAdmin } from './supabase';

// Cupones de descuento. El descuento se calcula sobre el subtotal (sin envío)
// y siempre en el servidor, con los datos de la base.

export type CouponKind = 'porcentaje' | 'monto';

export type Coupon = {
  code: string;
  kind: CouponKind;
  value: number;
  min_subtotal: number;
  max_uses: number | null;
  uses: number;
  first_purchase: boolean;
  expires_on: string | null;
  active: boolean;
  created_at: string;
};

export type CouponCheck = { ok: true; code: string; discount: number; label: string } | { ok: false; message: string };

/** " bienvenida10 " → "BIENVENIDA10". */
export function normalizeCode(code: string): string {
  return code.trim().toUpperCase().replace(/\s+/g, '');
}

export const CODE_RE = /^[A-Z0-9_-]{3,30}$/;

/** "10 %" o "$ 300". */
export function couponLabel(c: Pick<Coupon, 'kind' | 'value'>): string {
  return c.kind === 'porcentaje' ? `${c.value} %` : formatPrice(c.value);
}

export function discountFor(c: Pick<Coupon, 'kind' | 'value'>, subtotal: number): number {
  const amount = c.kind === 'porcentaje' ? Math.round((subtotal * c.value) / 100) : c.value;
  return Math.min(amount, subtotal);
}

/** Fecha de hoy en Uruguay, "2026-12-15". */
function today(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Montevideo' }).format(new Date());
}

/**
 * Revisa si el cupón vale para esta compra. El email es opcional: sin él no
 * se puede comprobar "solo primera compra", y se vuelve a revisar al confirmar.
 */
export async function checkCoupon(rawCode: string, subtotal: number, email?: string): Promise<CouponCheck> {
  const code = normalizeCode(rawCode);
  const invalid = { ok: false as const, message: 'Ese cupón no existe o ya no está activo.' };
  if (!CODE_RE.test(code)) return invalid;

  const db = supabaseAdmin();
  const { data, error } = await db.from('coupons').select('*').eq('code', code).maybeSingle();
  if (error) throw new Error(`No se pudo leer el cupón: ${error.message}`);
  const coupon = data as Coupon | null;
  if (!coupon || !coupon.active) return invalid;
  if (coupon.expires_on && coupon.expires_on < today()) return { ok: false, message: 'Ese cupón ya venció.' };
  if (coupon.max_uses !== null && coupon.uses >= coupon.max_uses) return { ok: false, message: 'Ese cupón ya se usó todas las veces posibles.' };
  if (subtotal < coupon.min_subtotal)
    return { ok: false, message: `Este cupón vale para compras desde ${formatPrice(coupon.min_subtotal)}.` };

  if (coupon.first_purchase && email) {
    const { count, error: e } = await db
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .ilike('customer_email', email)
      .in('status', ['pagado', 'enviado']);
    if (e) throw new Error(`No se pudieron revisar los pedidos: ${e.message}`);
    if ((count ?? 0) > 0) return { ok: false, message: 'Este cupón es solo para la primera compra.' };
  }

  return { ok: true, code, discount: discountFor(coupon, subtotal), label: couponLabel(coupon) };
}

// ───────────── Admin ─────────────

export async function listCoupons(): Promise<Coupon[]> {
  const { data, error } = await supabaseAdmin().from('coupons').select('*').order('created_at', { ascending: false });
  if (error) throw new Error(`No se pudieron leer los cupones: ${error.message}`);
  return data as Coupon[];
}

export async function createCoupon(
  input: Omit<Coupon, 'uses' | 'active' | 'created_at'>,
): Promise<'ok' | 'repetido'> {
  const { error } = await supabaseAdmin().from('coupons').insert(input);
  if (error?.code === '23505') return 'repetido';
  if (error) throw new Error(`No se pudo crear el cupón: ${error.message}`);
  return 'ok';
}

export async function setCouponActive(code: string, active: boolean): Promise<void> {
  const { error } = await supabaseAdmin().from('coupons').update({ active }).eq('code', code);
  if (error) throw new Error(`No se pudo cambiar el cupón: ${error.message}`);
}

/** Los pedidos guardan el código y el descuento, así que borrar no los cambia. */
export async function deleteCoupon(code: string): Promise<void> {
  const { error } = await supabaseAdmin().from('coupons').delete().eq('code', code);
  if (error) throw new Error(`No se pudo borrar el cupón: ${error.message}`);
}
