'use client';

import { useActionState, useState } from 'react';
import { reviewAction, type ReviewState } from '@/app/pedido/actions';
import { withResizedPhoto } from '@/lib/resize-photo';
import Honeypot from '@/components/Honeypot';

export default function ReviewForm({ orderId, productSlug, productName, defaultName }: { orderId: string; productSlug: string; productName: string; defaultName: string }) {
  const [rating, setRating] = useState(0);
  const [state, action, pending] = useActionState<ReviewState, FormData>(
    async (prev, formData) => reviewAction(orderId, productSlug, prev, await withResizedPhoto(formData)),
    {},
  );

  if (state.ok) return <p className="review-form__done">¡Gracias por tu reseña de {productName}! La publicamos en unos días.</p>;

  return (
    <form action={action} className="review-form">
      <Honeypot />
      <p className="review-form__title">{productName}</p>
      <fieldset className="review-form__stars">
        <legend className="pdp__label">Tu puntaje</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= rating ? 'is-on' : undefined}>
            <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} className="visually-hidden" />
            <span aria-hidden="true">★</span>
            <span className="visually-hidden">{n} {n === 1 ? 'estrella' : 'estrellas'}</span>
          </label>
        ))}
      </fieldset>
      <label className="checkout__field">
        <span className="pdp__label">Tu nombre (se publica así)</span>
        <input name="name" defaultValue={defaultName} maxLength={60} required />
      </label>
      <label className="checkout__field">
        <span className="pdp__label">¿Qué te pareció? (opcional)</span>
        <textarea name="body" rows={3} maxLength={1000} placeholder="Calce, tela, color…" />
      </label>
      <label className="checkout__field">
        <span className="pdp__label">Foto con la prenda puesta (opcional)</span>
        <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" />
      </label>
      {state.error && (
        <p className="checkout__error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn--dark" disabled={pending}>
        {pending ? 'Enviando…' : 'Enviar reseña'}
      </button>
    </form>
  );
}
