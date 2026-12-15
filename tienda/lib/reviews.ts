import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import type { Order } from './orders';
import { deletePhoto, uploadPhoto } from './storage';
import { supabaseAdmin, supabaseConfigured, supabasePublic } from './supabase';

// Reseñas de clientes. Las deja quien ya recibió su pedido, desde la página
// del pedido, y se ven en la ficha cuando se aprueban en el admin.

export type Review = {
  id: number;
  product_slug: string;
  author_name: string;
  rating: number;
  body: string;
  photo: string | null;
  approved: boolean;
  created_at: string;
};

export type ProductReviews = { average: number; count: number; reviews: Review[] };

/** Reseñas aprobadas de un producto. Se guardan unos minutos. */
export async function getProductReviews(slug: string): Promise<ProductReviews> {
  'use cache';
  cacheTag('resenas');
  cacheLife('minutes');
  if (!supabaseConfigured) return { average: 0, count: 0, reviews: [] };
  const { data, error } = await supabasePublic()
    .from('reviews')
    .select('id, product_slug, author_name, rating, body, photo, approved, created_at')
    .eq('product_slug', slug)
    .eq('approved', true)
    .order('created_at', { ascending: false })
    .limit(50);
  // Sin la tabla todavía (migración sin correr) la ficha sigue andando.
  if (error) {
    console.error(`No se pudieron leer las reseñas: ${error.message}`);
    return { average: 0, count: 0, reviews: [] };
  }
  const reviews = data as Review[];
  const average = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
  return { average, count: reviews.length, reviews };
}

/** "hoodie-canguro:negro:S" → "hoodie-canguro". */
export function productSlugOf(variantId: string): string {
  return variantId.split(':')[0];
}

/** Productos del pedido que se pueden reseñar, y si ya tienen reseña. */
export async function reviewableProducts(order: Order): Promise<{ slug: string; name: string; reviewed: boolean }[]> {
  if (order.status !== 'enviado') return [];
  const products = new Map<string, string>();
  for (const i of order.order_items) products.set(productSlugOf(i.variant_id), i.product_name);
  const { data, error } = await supabaseAdmin().from('reviews').select('product_slug').eq('order_id', order.id);
  if (error) {
    console.error(`No se pudieron leer las reseñas del pedido: ${error.message}`);
    return [];
  }
  const done = new Set(data.map((r) => r.product_slug as string));
  return [...products].map(([slug, name]) => ({ slug, name, reviewed: done.has(slug) }));
}

export async function createReview(
  order: Order,
  input: { productSlug: string; name: string; rating: number; body: string; photo: File | null },
): Promise<'ok' | 'repetida' | 'no_corresponde'> {
  const allowed = await reviewableProducts(order);
  const item = allowed.find((p) => p.slug === input.productSlug);
  if (!item) return 'no_corresponde';
  if (item.reviewed) return 'repetida';

  const photo = input.photo ? await uploadPhoto('resenas', `${order.number}-${input.productSlug}`, input.photo) : null;
  const { error } = await supabaseAdmin().from('reviews').insert({
    product_slug: input.productSlug,
    order_id: order.id,
    author_name: input.name,
    rating: input.rating,
    body: input.body,
    photo,
  });
  if (error) {
    if (photo) await deletePhoto(photo);
    if (error.code === '23505') return 'repetida';
    throw new Error(`No se pudo guardar la reseña: ${error.message}`);
  }
  return 'ok';
}

// ───────────── Admin ─────────────

export type AdminReview = Review & { product_name: string };

export async function listReviews(): Promise<AdminReview[]> {
  const { data, error } = await supabaseAdmin()
    .from('reviews')
    .select('id, product_slug, author_name, rating, body, photo, approved, created_at, products (name)')
    .order('approved')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw new Error(`No se pudieron leer las reseñas: ${error.message}`);
  return (data as unknown as (Review & { products: { name: string } | null })[]).map(({ products, ...r }) => ({
    ...r,
    product_name: products?.name ?? r.product_slug,
  }));
}

export async function setReviewApproved(id: number, approved: boolean): Promise<void> {
  const { error } = await supabaseAdmin().from('reviews').update({ approved }).eq('id', id);
  if (error) throw new Error(`No se pudo cambiar la reseña: ${error.message}`);
}

export async function deleteReview(id: number): Promise<void> {
  const db = supabaseAdmin();
  const { data } = await db.from('reviews').select('photo').eq('id', id).maybeSingle();
  const { error } = await db.from('reviews').delete().eq('id', id);
  if (error) throw new Error(`No se pudo borrar la reseña: ${error.message}`);
  if (data?.photo) await deletePhoto(data.photo as string);
}
