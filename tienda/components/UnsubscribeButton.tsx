'use client';

import { useActionState } from 'react';
import { unsubscribeAction, type NewsletterState } from '@/app/newsletter/actions';

export default function UnsubscribeButton({ email, signature }: { email: string; signature: string }) {
  const [state, action, pending] = useActionState<NewsletterState>(unsubscribeAction.bind(null, email, signature), {});
  if (state.ok) return <p role="status">Listo, ya no vas a recibir novedades.</p>;
  return (
    <form action={action}>
      <button type="submit" className="btn btn--dark" disabled={pending}>
        {pending ? 'Un momento…' : 'Sí, darme de baja'}
      </button>
      {state.error && (
        <p className="checkout__error" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
