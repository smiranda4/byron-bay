'use server';

import { formText as text } from '@/lib/form';
import { getOrder } from '@/lib/orders';
import { createReview } from '@/lib/reviews';
import { allow, isBot, TOO_MANY } from '@/lib/rate-limit';
import { checkPhoto } from '@/lib/storage';

export type ReviewState = { ok?: boolean; error?: string };

export async function reviewAction(orderId: string, productSlug: string, _prev: ReviewState, formData: FormData): Promise<ReviewState> {
  const rating = Number(formData.get('rating'));
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: 'Elegí de 1 a 5 estrellas.' };
  const name = text(formData, 'name', 60);
  if (name.length < 2) return { error: 'Escribí tu nombre.' };
  const body = text(formData, 'body', 1000);
  const file = formData.get('photo');
  const photo = file instanceof File && file.size > 0 ? file : null;
  if (photo) {
    const problem = checkPhoto(photo);
    if (problem) return { error: problem };
  }

  if (isBot(formData)) return { error: 'No pudimos guardar tu reseña.' };
  if (!(await allow('resena'))) return { error: TOO_MANY };
  try {
    const order = await getOrder(orderId);
    if (!order) return { error: 'No encontramos el pedido.' };
    const result = await createReview(order, { productSlug, name, rating, body, photo });
    if (result === 'repetida') return { error: 'Ya dejaste una reseña de este producto.' };
    if (result === 'no_corresponde') return { error: 'Podés dejar una reseña cuando recibas el pedido.' };
  } catch (error) {
    console.error(error);
    return { error: 'No pudimos guardar tu reseña. Probá de nuevo en un rato.' };
  }
  return { ok: true };
}
