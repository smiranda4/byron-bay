'use client';

import { useActionState } from 'react';
import { trackOrder, type TrackState } from '@/app/seguimiento/actions';
import Honeypot from '@/components/Honeypot';

export default function TrackOrderForm() {
  const [state, action, pending] = useActionState<TrackState, FormData>(trackOrder, {});
  return (
    <form action={action} className="legal__form">
      <Honeypot />
      <label className="checkout__field">
        <span className="pdp__label">Número de pedido</span>
        <input name="order" placeholder="BB-1001" required defaultValue={state.values?.order} />
      </label>
      <label className="checkout__field">
        <span className="pdp__label">Email</span>
        <input name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} />
      </label>
      {state.error && (
        <p className="checkout__error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn--dark" disabled={pending}>
        {pending ? 'Buscando…' : 'Ver mi pedido'}
      </button>
    </form>
  );
}
