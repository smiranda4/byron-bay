import 'server-only';
import { SIZES } from './catalog';
import type { Order } from './orders';
import { supabaseAdmin } from './supabase';

// Lecturas y cambios del panel de admin. Usan la clave secreta, así que
// solo se llaman después de requireAdmin().

export type OrderStatus = Order['status'];
export const ORDER_STATUSES: OrderStatus[] = ['pendiente', 'pagado', 'enviado', 'cancelado'];

export type OrderRow = Pick<
  Order,
  'id' | 'number' | 'status' | 'customer_name' | 'customer_phone' | 'shipping_method' | 'total' | 'created_at'
> & { item_count: number };

export async function listOrders(status?: OrderStatus): Promise<OrderRow[]> {
  let query = supabaseAdmin()
    .from('orders')
    .select('id, number, status, customer_name, customer_phone, shipping_method, total, created_at, order_items (qty)')
    .order('created_at', { ascending: false })
    .limit(200);
  if (status) query = query.eq('status', status);
  const { data, error } = await query;
  if (error) throw new Error(`No se pudieron leer los pedidos: ${error.message}`);
  return (data as (Omit<OrderRow, 'item_count'> & { order_items: { qty: number }[] })[]).map(({ order_items, ...o }) => ({
    ...o,
    item_count: order_items.reduce((n, i) => n + i.qty, 0),
  }));
}

export async function countOrders(): Promise<Record<OrderStatus, number>> {
  const counts = { pendiente: 0, pagado: 0, enviado: 0, cancelado: 0 };
  await Promise.all(
    ORDER_STATUSES.map(async (s) => {
      const { count, error } = await supabaseAdmin().from('orders').select('id', { count: 'exact', head: true }).eq('status', s);
      if (error) throw new Error(error.message);
      counts[s] = count ?? 0;
    }),
  );
  return counts;
}

export type AdminOrder = Order & { notes: string | null; mp_payment_id: string | null; paid_at: string | null; shipped_at: string | null };

export async function getAdminOrder(id: string): Promise<AdminOrder | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select(
      'id, number, status, customer_name, customer_email, customer_phone, shipping_method, shipping_address, notes, subtotal, shipping_cost, total, created_at, paid_at, shipped_at, mp_payment_id, order_items (product_name, color_name, size, unit_price, qty)',
    )
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(`No se pudo leer el pedido: ${error.message}`);
  return data as AdminOrder | null;
}

/**
 * Pago recibido por fuera de la web (transferencia, efectivo): usa la misma
 * función que Mercado Pago, que descuenta el stock de todo el pedido junto.
 */
export async function markPaid(id: string): Promise<'ok' | 'sin_stock'> {
  const { error } = await supabaseAdmin().rpc('confirm_order_paid', { p_order_id: id, p_payment_id: `manual:${id}` });
  if (error?.message.includes('sin_stock')) return 'sin_stock';
  if (error) throw new Error(`No se pudo marcar como pagado: ${error.message}`);
  return 'ok';
}

export async function markShipped(id: string): Promise<void> {
  const { error } = await supabaseAdmin()
    .from('orders')
    .update({ status: 'enviado', shipped_at: new Date().toISOString() })
    .eq('id', id)
    .eq('status', 'pagado');
  if (error) throw new Error(`No se pudo marcar como enviado: ${error.message}`);
}

/** Solo pedidos sin pagar: todavía no descontaron stock. */
export async function cancelOrder(id: string): Promise<void> {
  const { error } = await supabaseAdmin().from('orders').update({ status: 'cancelado' }).eq('id', id).eq('status', 'pendiente');
  if (error) throw new Error(`No se pudo cancelar: ${error.message}`);
}

export type AdminProduct = {
  slug: string;
  name: string;
  price: number;
  badge: string | null;
  active: boolean;
  colors: { slug: string; name: string; hex: string; image: string; variants: { id: string; size: string; stock: number }[] }[];
};

export async function listAdminProducts(): Promise<AdminProduct[]> {
  const { data, error } = await supabaseAdmin()
    .from('products')
    .select('slug, name, price, badge, active, position, product_colors (slug, name, hex, image, position, variants (id, size, stock))')
    .order('position');
  if (error) throw new Error(`No se pudieron leer los productos: ${error.message}`);
  type Row = Omit<AdminProduct, 'colors'> & { product_colors: (AdminProduct['colors'][number] & { position: number })[] };
  return (data as Row[]).map(({ product_colors, ...p }) => ({
    ...p,
    colors: [...product_colors]
      .sort((a, b) => a.position - b.position)
      .map((c) => ({ ...c, variants: [...c.variants].sort((a, b) => sizeIndex(a.size) - sizeIndex(b.size)) })),
  }));
}

function sizeIndex(size: string): number {
  return (SIZES as readonly string[]).indexOf(size);
}

/** "099 123 456" → "59899123456", para abrir WhatsApp con el cliente. */
export function uyWhatsapp(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('598')) return digits;
  if (digits.startsWith('0')) return `598${digits.slice(1)}`;
  return `598${digits}`;
}

export async function updateProduct(
  slug: string,
  changes: { price: number; badge: string | null; active: boolean },
  stock: { id: string; stock: number }[],
): Promise<void> {
  const db = supabaseAdmin();
  const { error } = await db
    .from('products')
    .update({ ...changes, updated_at: new Date().toISOString() })
    .eq('slug', slug);
  if (error) throw new Error(`No se pudo guardar el producto: ${error.message}`);
  for (const v of stock) {
    const { error: e } = await db.from('variants').update({ stock: v.stock }).eq('id', v.id).eq('product_slug', slug);
    if (e) throw new Error(`No se pudo guardar el stock: ${e.message}`);
  }
}
