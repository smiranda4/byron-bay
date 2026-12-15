import type { FormState } from '@/app/admin/actions';

export default function ActionMessage({ state }: { state: FormState }) {
  if (state.error)
    return (
      <p className="checkout__error" role="alert">
        {state.error}
      </p>
    );
  if (state.ok)
    return (
      <p className="cart-summary__note" role="status">
        {state.ok}
      </p>
    );
  return null;
}
