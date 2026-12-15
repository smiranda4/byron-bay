import 'server-only';
import { emailConfigured, layout, sendEmail } from './email';
import { siteUrl } from './site';
import { supabaseAdmin } from './supabase';

// Avisos de "volvió el stock".

/** Anota el aviso. Si ya estaba anotado para ese talle, no lo repite. */
export async function subscribeStockAlert(variantId: string, email: string): Promise<'ok' | 'hay_stock' | 'no_existe'> {
  const db = supabaseAdmin();
  const { data: variant, error } = await db.from('variants').select('stock').eq('id', variantId).maybeSingle();
  if (error) throw new Error(`No se pudo leer el stock: ${error.message}`);
  if (!variant) return 'no_existe';
  if ((variant.stock as number) > 0) return 'hay_stock';
  const { error: insertError } = await db.from('stock_alerts').insert({ variant_id: variantId, email });
  // 23505: ya estaba anotado, para el cliente es lo mismo.
  if (insertError && insertError.code !== '23505') throw new Error(`No se pudo guardar el aviso: ${insertError.message}`);
  return 'ok';
}

/** Cuántas personas esperan cada talle, por id de variante. */
export async function waitingByVariant(): Promise<Map<string, number>> {
  const { data, error } = await supabaseAdmin().from('stock_alerts').select('variant_id').is('notified_at', null);
  if (error) throw new Error(`No se pudieron leer los avisos: ${error.message}`);
  const counts = new Map<string, number>();
  for (const row of data) counts.set(row.variant_id as string, (counts.get(row.variant_id as string) ?? 0) + 1);
  return counts;
}

/**
 * Manda el mail a todos los que esperaban estos talles. Sin mails
 * configurados no hace nada: los avisos quedan pendientes.
 */
export async function notifyRestocked(variantIds: string[]): Promise<{ sent: number; pending: number }> {
  if (variantIds.length === 0) return { sent: 0, pending: 0 };
  const db = supabaseAdmin();
  const { data, error } = await db
    .from('stock_alerts')
    .select('id, email, variant_id, variants (size, product_slug, color_slug, product_colors (name, products (name)))')
    .in('variant_id', variantIds)
    .is('notified_at', null);
  if (error) throw new Error(`No se pudieron leer los avisos: ${error.message}`);
  if (!emailConfigured()) return { sent: 0, pending: data.length };

  type Row = {
    id: number;
    email: string;
    variants: {
      size: string;
      product_slug: string;
      color_slug: string;
      product_colors: { name: string; products: { name: string } | null } | null;
    } | null;
  };
  let sent = 0;
  for (const row of data as unknown as Row[]) {
    const v = row.variants;
    if (!v) continue;
    const name = `${v.product_colors?.products?.name ?? 'Tu prenda'} ${v.product_colors?.name ?? ''}`.trim();
    const url = `${siteUrl()}/productos/${v.product_slug}?color=${v.color_slug}`;
    const { html, text } = layout({
      title: 'Volvió tu talle',
      paragraphs: [
        `Hay stock de nuevo de ${name} en talle ${v.size}.`,
        'Avisamos a todos los que lo estaban esperando al mismo tiempo, así que si lo querés, no esperes mucho.',
      ],
      button: { label: 'Ver el producto', url },
    });
    await sendEmail({ to: row.email, subject: `Volvió ${name} talle ${v.size}`, html, text });
    // Se marca aunque el mail falle, para no mandarlo dos veces si se reintenta.
    await db.from('stock_alerts').update({ notified_at: new Date().toISOString() }).eq('id', row.id);
    sent++;
  }
  return { sent, pending: 0 };
}
