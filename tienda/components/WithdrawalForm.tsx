'use client';

import { useActionState } from 'react';
import { requestWithdrawal, type WithdrawalState } from '@/app/arrepentimiento/actions';
import { whatsappUrl } from '@/lib/site';
import Honeypot from '@/components/Honeypot';

export default function WithdrawalForm() {
  const [state, action, pending] = useActionState<WithdrawalState, FormData>(requestWithdrawal, {});

  if (state.done) {
    return (
      <div className="checkout__message" role="status">
        <p>
          <strong>Recibimos tu pedido de arrepentimiento.</strong>
        </p>
        <p>
          Constancia {state.done.code} ({state.done.date}). Te escribimos en las próximas 24 horas hábiles para coordinar la devolución.
        </p>
      </div>
    );
  }

  const v = state.values ?? {};
  const waText = `Hola! Quiero arrepentirme de mi compra${v.order ? ` (pedido ${v.order})` : ''}. Soy ${v.name ?? ''}.`;

  return (
    <form action={action} className="legal__form">
      <Honeypot />
      <label className="checkout__field">
        <span className="pdp__label">Nombre y apellido</span>
        <input name="name" autoComplete="name" required defaultValue={v.name} />
      </label>
      <label className="checkout__field">
        <span className="pdp__label">Email con el que compraste</span>
        <input name="email" type="email" autoComplete="email" required defaultValue={v.email} />
      </label>
      <label className="checkout__field">
        <span className="pdp__label">Celular</span>
        <input name="phone" type="tel" autoComplete="tel" defaultValue={v.phone} />
      </label>
      <label className="checkout__field">
        <span className="pdp__label">Número de pedido (si lo tenés)</span>
        <input name="order" placeholder="BB-1001" defaultValue={v.order} />
      </label>
      <label className="checkout__field">
        <span className="pdp__label">Comentario (opcional)</span>
        <textarea name="reason" rows={3} defaultValue={v.reason} />
      </label>
      {state.error && (
        <p className="checkout__error" role="alert">
          {state.error}
        </p>
      )}
      {state.whatsapp ? (
        <a className="btn btn--dark" href={whatsappUrl(waText)} target="_blank" rel="noopener noreferrer">
          Avisar por WhatsApp
        </a>
      ) : (
        <button type="submit" className="btn btn--dark" disabled={pending}>
          {pending ? 'Enviando…' : 'Me arrepiento de mi compra'}
        </button>
      )}
    </form>
  );
}
