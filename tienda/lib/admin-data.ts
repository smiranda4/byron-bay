import 'server-only';
import { DEFAULT_SIZES, type Category, type SizeChartRow } from './catalog';
import { EXAMPLE_CATEGORIES } from './catalog-example';
import type { Order } from './orders';
import { waitingByVariant } from './stock-alerts';
import { deletePhoto, uploadPhoto } from './storage';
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

export type AdminOrder = Order & { notes: string | null; mp_payment_id: string | null };

/** Todos los pedidos con su detalle, para exportar. */
export async function listOrdersForExport(status?: OrderStatus): Promise<AdminOrder[]> {
  const rows: AdminOrder[] = [];
  // De a 1000, el máximo que devuelve Supabase por consulta.
  for (let from = 0; ; from += 1000) {
    let query = supabaseAdmin()
      .from('orders')
      .select(
        'id, number, status, customer_name, customer_email, customer_phone, shipping_method, shipping_address, notes, subtotal, shipping_cost, coupon_code, discount, total, created_at, paid_at, shipped_at, tracking_code, mp_payment_id, order_items (variant_id, product_name, color_name, size, unit_price, qty)',
      )
      .order('number', { ascending: false })
      .range(from, from + 999);
    if (status) query = query.eq('status', status);
    const { data, error } = await query;
    if (error) throw new Error(`No se pudieron leer los pedidos: ${error.message}`);
    rows.push(...(data as AdminOrder[]));
    if (data.length < 1000) return rows;
  }
}

export async function getAdminOrder(id: string): Promise<AdminOrder | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select(
      'id, number, status, customer_name, customer_email, customer_phone, shipping_method, shipping_address, notes, subtotal, shipping_cost, coupon_code, discount, total, created_at, paid_at, shipped_at, tracking_code, mp_payment_id, order_items (variant_id, product_name, color_name, size, unit_price, qty)',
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

export async function markShipped(id: string, trackingCode: string | null): Promise<void> {
  const { error } = await supabaseAdmin()
    .from('orders')
    .update({ status: 'enviado', shipped_at: new Date().toISOString(), tracking_code: trackingCode })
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
  type: string;
  /** Talles de su categoría, en orden. */
  sizes: string[];
  name: string;
  short_name: string;
  description: string;
  price: number;
  badge: string | null;
  active: boolean;
  colors: { slug: string; name: string; hex: string; image: string; gallery: string[]; variants: { id: string; size: string; stock: number; waiting: number }[] }[];
};

export async function listAdminProducts(): Promise<AdminProduct[]> {
  const { data, error } = await supabaseAdmin()
    .from('products')
    .select('slug, type, name, short_name, description, price, badge, active, position, product_colors (*, variants (id, size, stock))')
    .order('position');
  if (error) throw new Error(`No se pudieron leer los productos: ${error.message}`);
  const [waiting, categories] = await Promise.all([waitingByVariant(), listCategories()]);
  type Row = Omit<AdminProduct, 'colors' | 'sizes'> & {
    product_colors: (Omit<AdminProduct['colors'][number], 'variants'> & { position: number; variants: { id: string; size: string; stock: number }[] })[];
  };
  return (data as Row[]).map(({ product_colors, ...p }) => {
    const sizes = categories.find((c) => c.slug === p.type)?.sizes ?? DEFAULT_SIZES;
    return {
      ...p,
      sizes,
      colors: [...product_colors]
        .sort((a, b) => a.position - b.position)
        .map((c) => ({
          ...c,
          gallery: c.gallery ?? [],
          // Una celda por talle de la categoría, en su orden (los talles quitados no se muestran).
          variants: sizes.flatMap((size) => {
            const v = c.variants.find((x) => x.size === size);
            return v ? [{ ...v, waiting: waiting.get(v.id) ?? 0 }] : [];
          }),
        })),
    };
  });
}

// ───────────── Categorías ─────────────

export type AdminCategory = Category & { position: number; products: number };

/** Categorías en orden, con cuántos productos tiene cada una. */
export async function listCategories(): Promise<AdminCategory[]> {
  const db = supabaseAdmin();
  const [{ data, error }, { data: products, error: e2 }] = await Promise.all([
    db.from('categories').select('slug, name, plural, sizes, size_chart, position').order('position').order('created_at'),
    db.from('products').select('type'),
  ]);
  if (e2) throw new Error(`No se pudieron leer los productos: ${e2.message}`);
  const count = (slug: string) => products.filter((p) => p.type === slug).length;
  if (error) {
    // Sin la migración 0009: las dos de siempre, para que el admin siga andando.
    console.error(`Categorías de ejemplo (falta la migración 0009?): ${error.message}`);
    return EXAMPLE_CATEGORIES.map((c, i) => ({ ...c, position: i, products: count(c.slug) }));
  }
  type Row = { slug: string; name: string; plural: string; sizes: string[]; size_chart: SizeChartRow[]; position: number };
  return (data as Row[]).map((c) => ({
    slug: c.slug,
    name: c.name,
    plural: c.plural,
    sizes: c.sizes,
    chart: c.size_chart ?? [],
    position: c.position,
    products: count(c.slug),
  }));
}

export async function createCategory(input: { name: string; plural: string; sizes: string[] }): Promise<'ok' | 'repetido'> {
  const db = supabaseAdmin();
  const slug = slugify(input.plural).slice(0, 40) || 'categoria';
  const { data: existing, error } = await db.from('categories').select('slug, position');
  if (error) throw new Error(`No se pudieron leer las categorías (¿corriste la migración 0009?): ${error.message}`);
  if (existing.some((c) => c.slug === slug)) return 'repetido';
  const position = existing.reduce((max, c) => Math.max(max, (c.position as number) + 1), 0);
  const { error: insertError } = await db.from('categories').insert({ slug, name: input.name, plural: input.plural, sizes: input.sizes, position });
  if (insertError) throw new Error(`No se pudo crear la categoría: ${insertError.message}`);
  return 'ok';
}

export async function updateCategory(
  slug: string,
  changes: { name: string; plural: string; sizes: string[]; size_chart: SizeChartRow[]; position: number },
): Promise<void> {
  const db = supabaseAdmin();
  const { error } = await db.from('categories').update(changes).eq('slug', slug);
  if (error) throw new Error(`No se pudo guardar la categoría: ${error.message}`);
  const { data: products, error: e2 } = await db.from('products').select('slug').eq('type', slug);
  if (e2) throw new Error(`No se pudieron leer los productos: ${e2.message}`);
  for (const p of products) await ensureVariants(p.slug as string, changes.sizes);
}

export async function deleteCategory(slug: string): Promise<'ok' | 'con_productos'> {
  const db = supabaseAdmin();
  const { count, error } = await db.from('products').select('slug', { count: 'exact', head: true }).eq('type', slug);
  if (error) throw new Error(`No se pudieron revisar los productos: ${error.message}`);
  if ((count ?? 0) > 0) return 'con_productos';
  const { error: e2 } = await db.from('categories').delete().eq('slug', slug);
  if (e2) throw new Error(`No se pudo borrar la categoría: ${e2.message}`);
  return 'ok';
}

/**
 * Crea con stock 0 los talles que le falten a cada color del producto (por
 * ejemplo, al sumar el talle L a la categoría o cambiar el producto de categoría).
 */
async function ensureVariants(productSlug: string, sizes: string[]): Promise<void> {
  const db = supabaseAdmin();
  const { data: colors, error } = await db.from('product_colors').select('slug').eq('product_slug', productSlug);
  if (error) throw new Error(`No se pudieron leer los colores: ${error.message}`);
  const rows = colors.flatMap((c) =>
    sizes.map((size) => ({ id: `${productSlug}:${c.slug}:${size}`, product_slug: productSlug, color_slug: c.slug as string, size, stock: 0 })),
  );
  if (rows.length === 0) return;
  const { error: e2 } = await db.from('variants').upsert(rows, { onConflict: 'id', ignoreDuplicates: true });
  if (e2) throw new Error(`No se pudieron crear los talles: ${e2.message}`);
}

async function categorySizes(type: string): Promise<string[]> {
  const { data, error } = await supabaseAdmin().from('categories').select('sizes').eq('slug', type).maybeSingle();
  if (error) throw new Error(`No se pudo leer la categoría: ${error.message}`);
  return (data?.sizes as string[] | undefined) ?? DEFAULT_SIZES;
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
  changes: { type: string; name: string; short_name: string; description: string; price: number; badge: string | null; active: boolean },
  stock: { id: string; stock: number }[],
): Promise<void> {
  const db = supabaseAdmin();
  await ensureVariants(slug, await categorySizes(changes.type));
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

/** "Buzo Cuello V" → "buzo-cuello-v". */
function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

/** Crea el producto oculto: se muestra cuando tenga colores y lo marques visible. */
export async function createProduct(input: {
  name: string;
  shortName: string;
  type: string;
  price: number;
  description: string;
}): Promise<string> {
  const db = supabaseAdmin();
  const base = slugify(input.name) || 'producto';
  const { data: existing, error } = await db.from('products').select('slug, position');
  if (error) throw new Error(`No se pudieron leer los productos: ${error.message}`);
  const taken = new Set(existing.map((p) => p.slug as string));
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;
  const position = existing.reduce((max, p) => Math.max(max, (p.position as number) + 1), 0);

  const { error: insertError } = await db.from('products').insert({
    slug,
    type: input.type,
    name: input.name,
    short_name: input.shortName,
    price: input.price,
    description: input.description,
    details: [],
    position,
    active: false,
  });
  if (insertError) throw new Error(`No se pudo crear el producto: ${insertError.message}`);
  return slug;
}

async function hasOrders(variantPrefix: string): Promise<boolean> {
  const { count, error } = await supabaseAdmin()
    .from('order_items')
    .select('id', { count: 'exact', head: true })
    .like('variant_id', `${variantPrefix}%`);
  if (error) throw new Error(`No se pudieron revisar los pedidos: ${error.message}`);
  return (count ?? 0) > 0;
}

/** Agrega un color con su foto y stock 0 en cada talle. */
export async function addColor(productSlug: string, input: { name: string; hex: string; photo: File }): Promise<'ok' | 'repetido'> {
  const db = supabaseAdmin();
  const colorSlug = slugify(input.name);
  const { data: colors, error } = await db.from('product_colors').select('slug, position').eq('product_slug', productSlug);
  if (error) throw new Error(`No se pudieron leer los colores: ${error.message}`);
  if (colors.some((c) => c.slug === colorSlug)) return 'repetido';
  const position = colors.reduce((max, c) => Math.max(max, (c.position as number) + 1), 0);
  const { data: product, error: productError } = await db.from('products').select('type').eq('slug', productSlug).single();
  if (productError) throw new Error(`No se encontró el producto: ${productError.message}`);
  const productType = product.type as string;

  const image = await uploadPhoto(productSlug, colorSlug, input.photo);
  const { error: colorError } = await db
    .from('product_colors')
    .insert({ product_slug: productSlug, slug: colorSlug, name: input.name, hex: input.hex, image, position });
  if (colorError) {
    await deletePhoto(image);
    throw new Error(`No se pudo agregar el color: ${colorError.message}`);
  }
  const { error: variantsError } = await db.from('variants').insert(
    (await categorySizes(productType)).map((size) => ({ id: `${productSlug}:${colorSlug}:${size}`, product_slug: productSlug, color_slug: colorSlug, size, stock: 0 })),
  );
  if (variantsError) throw new Error(`No se pudieron crear los talles: ${variantsError.message}`);
  return 'ok';
}

export async function changeColorPhoto(productSlug: string, colorSlug: string, photo: File): Promise<void> {
  const db = supabaseAdmin();
  const { data: color, error } = await db
    .from('product_colors')
    .select('image')
    .eq('product_slug', productSlug)
    .eq('slug', colorSlug)
    .single();
  if (error) throw new Error(`No se encontró el color: ${error.message}`);
  const image = await uploadPhoto(productSlug, colorSlug, photo);
  const { error: updateError } = await db
    .from('product_colors')
    .update({ image })
    .eq('product_slug', productSlug)
    .eq('slug', colorSlug);
  if (updateError) throw new Error(`No se pudo cambiar la foto: ${updateError.message}`);
  await deletePhoto(color.image as string);
}

/** No borra colores que ya se vendieron: los pedidos los necesitan. */
// ───────────── Más fotos por color ─────────────

export const MAX_GALLERY = 8;

async function readColorPhotos(productSlug: string, colorSlug: string): Promise<{ image: string; gallery: string[] }> {
  const { data, error } = await supabaseAdmin()
    .from('product_colors')
    .select('*')
    .eq('product_slug', productSlug)
    .eq('slug', colorSlug)
    .single();
  if (error) throw new Error(`No se encontró el color: ${error.message}`);
  if (!('gallery' in data)) throw new Error('Falta correr la migración 0010_fotos.sql en Supabase.');
  return { image: data.image as string, gallery: (data.gallery as string[]) ?? [] };
}

async function saveColorPhotos(productSlug: string, colorSlug: string, photos: { image: string; gallery: string[] }): Promise<void> {
  const { error } = await supabaseAdmin().from('product_colors').update(photos).eq('product_slug', productSlug).eq('slug', colorSlug);
  if (error) throw new Error(`No se pudieron guardar las fotos: ${error.message}`);
}

/** Suma fotos al final de la galería del color. */
export async function addColorPhotos(productSlug: string, colorSlug: string, files: File[]): Promise<'ok' | 'muchas'> {
  const current = await readColorPhotos(productSlug, colorSlug);
  if (current.gallery.length + files.length > MAX_GALLERY) return 'muchas';
  const urls: string[] = [];
  for (const file of files) urls.push(await uploadPhoto(productSlug, `${colorSlug}-extra`, file));
  await saveColorPhotos(productSlug, colorSlug, { image: current.image, gallery: [...current.gallery, ...urls] });
  return 'ok';
}

export async function removeColorPhoto(productSlug: string, colorSlug: string, url: string): Promise<void> {
  const current = await readColorPhotos(productSlug, colorSlug);
  if (!current.gallery.includes(url)) return;
  await saveColorPhotos(productSlug, colorSlug, { image: current.image, gallery: current.gallery.filter((u) => u !== url) });
  await deletePhoto(url);
}

/** Pasa una foto de la galería a principal; la principal de antes queda primera en la galería. */
export async function makeMainPhoto(productSlug: string, colorSlug: string, url: string): Promise<void> {
  const current = await readColorPhotos(productSlug, colorSlug);
  if (!current.gallery.includes(url)) return;
  await saveColorPhotos(productSlug, colorSlug, { image: url, gallery: [current.image, ...current.gallery.filter((u) => u !== url)] });
}

export async function deleteColor(productSlug: string, colorSlug: string): Promise<'ok' | 'con_pedidos'> {
  if (await hasOrders(`${productSlug}:${colorSlug}:`)) return 'con_pedidos';
  const db = supabaseAdmin();
  const { data: color } = await db
    .from('product_colors')
    .select('*')
    .eq('product_slug', productSlug)
    .eq('slug', colorSlug)
    .maybeSingle();
  const { error } = await db.from('product_colors').delete().eq('product_slug', productSlug).eq('slug', colorSlug);
  if (error) throw new Error(`No se pudo quitar el color: ${error.message}`);
  if (color) for (const url of [color.image, ...(color.gallery ?? [])]) await deletePhoto(url as string);
  return 'ok';
}

/** No borra productos que ya se vendieron: se pueden ocultar. */
export async function deleteProduct(productSlug: string): Promise<'ok' | 'con_pedidos'> {
  if (await hasOrders(`${productSlug}:`)) return 'con_pedidos';
  const db = supabaseAdmin();
  const { data: colors } = await db.from('product_colors').select('*').eq('product_slug', productSlug);
  const { error } = await db.from('products').delete().eq('slug', productSlug);
  if (error) throw new Error(`No se pudo quitar el producto: ${error.message}`);
  for (const c of colors ?? []) for (const url of [c.image, ...(c.gallery ?? [])]) await deletePhoto(url as string);
  return 'ok';
}
