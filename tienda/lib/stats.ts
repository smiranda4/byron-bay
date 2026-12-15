import 'server-only';
import { supabaseAdmin } from './supabase';

// Números del panel: ventas del mes, más vendidos y stock bajo. Cuentan solo
// pedidos pagados o enviados, por la fecha en que se pagaron.

const TZ = 'America/Montevideo';
const LOW_STOCK = 2;

/** "2026-12" en hora de Uruguay. */
function monthKey(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit' }).format(date).slice(0, 7);
}

/** "2026-12-15" en hora de Uruguay. */
function dayKey(date: Date): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(date);
}

export type Stats = {
  month: { sales: number; orders: number; units: number; average: number };
  lastMonth: { sales: number; orders: number };
  pending: number;
  days: { day: string; sales: number }[];
  topSellers: { name: string; units: number; sales: number }[];
  lowStock: { id: string; product: string; color: string; size: string; stock: number }[];
};

export async function getStats(now = new Date()): Promise<Stats> {
  const db = supabaseAdmin();
  // Desde hace 62 días alcanza para este mes, el anterior y los últimos 30 días.
  const since = new Date(now.getTime() - 62 * 24 * 60 * 60 * 1000).toISOString();
  const top90 = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString();

  const [paid, pending, items, variants] = await Promise.all([
    db.from('orders').select('total, paid_at, order_items (qty)').in('status', ['pagado', 'enviado']).gte('paid_at', since),
    db.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pendiente'),
    db
      .from('order_items')
      .select('product_name, color_name, unit_price, qty, orders!inner (status, paid_at)')
      .in('orders.status', ['pagado', 'enviado'])
      .gte('orders.paid_at', top90),
    db.from('variants').select('id, size, stock, product_colors (name, products (name, active))').lte('stock', LOW_STOCK).order('stock'),
  ]);
  for (const r of [paid, pending, items, variants]) if (r.error) throw new Error(`No se pudieron leer las estadísticas: ${r.error.message}`);

  const thisMonth = monthKey(now);
  const prevMonth = monthKey(new Date(Date.UTC(Number(thisMonth.slice(0, 4)), Number(thisMonth.slice(5, 7)) - 2, 15)));
  const month = { sales: 0, orders: 0, units: 0, average: 0 };
  const lastMonth = { sales: 0, orders: 0 };

  const dayTotals = new Map<string, number>();
  const days: { day: string; sales: number }[] = [];
  for (let i = 29; i >= 0; i--) {
    const day = dayKey(new Date(now.getTime() - i * 24 * 60 * 60 * 1000));
    dayTotals.set(day, 0);
    days.push({ day, sales: 0 });
  }

  for (const o of paid.data as unknown as { total: number; paid_at: string; order_items: { qty: number }[] }[]) {
    const date = new Date(o.paid_at);
    const m = monthKey(date);
    if (m === thisMonth) {
      month.sales += o.total;
      month.orders++;
      month.units += o.order_items.reduce((n, i) => n + i.qty, 0);
    } else if (m === prevMonth) {
      lastMonth.sales += o.total;
      lastMonth.orders++;
    }
    const d = dayKey(date);
    if (dayTotals.has(d)) dayTotals.set(d, dayTotals.get(d)! + o.total);
  }
  month.average = month.orders ? Math.round(month.sales / month.orders) : 0;
  for (const d of days) d.sales = dayTotals.get(d.day) ?? 0;

  const sellers = new Map<string, { name: string; units: number; sales: number }>();
  for (const i of items.data as unknown as { product_name: string; color_name: string; unit_price: number; qty: number }[]) {
    const name = `${i.product_name} · ${i.color_name}`;
    const s = sellers.get(name) ?? { name, units: 0, sales: 0 };
    s.units += i.qty;
    s.sales += i.qty * i.unit_price;
    sellers.set(name, s);
  }
  const topSellers = [...sellers.values()].sort((a, b) => b.units - a.units || b.sales - a.sales).slice(0, 5);

  type VariantRow = { id: string; size: string; stock: number; product_colors: { name: string; products: { name: string; active: boolean } | null } | null };
  const lowStock = (variants.data as unknown as VariantRow[])
    .filter((v) => v.product_colors?.products?.active)
    .map((v) => ({ id: v.id, product: v.product_colors!.products!.name, color: v.product_colors!.name, size: v.size, stock: v.stock }));

  return { month, lastMonth, pending: pending.count ?? 0, days, topSellers, lowStock };
}
