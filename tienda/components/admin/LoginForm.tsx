'use client';

import { useActionState } from 'react';
import { loginAction, type FormState } from '@/app/admin/actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(loginAction, {});
  return (
    <form action={action} className="admin__login-form">
      <label className="checkout__field">
        <span className="pdp__label">Contraseña</span>
        <input name="password" type="password" autoComplete="current-password" required autoFocus />
      </label>
      {state.error && (
        <p className="checkout__error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="btn btn--dark btn--block" disabled={pending}>
        {pending ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  );
}
