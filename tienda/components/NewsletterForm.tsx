'use client';

import { useActionState } from 'react';
import { newsletterAction, type NewsletterState } from '@/app/newsletter/actions';
import Honeypot from '@/components/Honeypot';

export default function NewsletterForm() {
  const [state, action, pending] = useActionState<NewsletterState, FormData>(newsletterAction, {});
  if (state.ok) return <p className="newsletter__done">¡Listo! Te avisamos del próximo drop.</p>;
  return (
    <form action={action} className="newsletter">
      <Honeypot />
      <label htmlFor="newsletter-email" className="visually-hidden">
        Tu email
      </label>
      <div className="newsletter__row">
        <input id="newsletter-email" name="email" type="email" placeholder="Tu email" autoComplete="email" required />
        <button type="submit" disabled={pending}>
          {pending ? '…' : 'Anotarme'}
        </button>
      </div>
      {state.error && (
        <span className="newsletter__error" role="alert">
          {state.error}
        </span>
      )}
    </form>
  );
}
