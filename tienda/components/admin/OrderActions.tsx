'use client';

import { useActionState } from 'react';
import { orderAction, type FormState } from '@/app/admin/actions';
import type { OrderStatus } from '@/lib/admin-data';

export default function OrderActions({ id, status }: { id: string; status: OrderStatus }) {
  const [state, action, pending] = useActionState<FormState, FormData>(orderAction.bind(null, id), {});

  return (
    <form action={action} className="admin__actions">
      {status === 'pendiente' && (
        <>
          <p className="cart-summary__note">Cuando te paguen por transferencia o en efectivo, marcalo como pagado: se descuenta el stock.</p>
          <button type="submit" name="action" value="pagado" className="btn btn--dark btn--block" disabled={pending}>
            Marcar como pagado
          </button>
          <button type="submit" name="action" value="cancelado" className="link-button" disabled={pending}>
            Cancelar pedido
          </button>
        </>
      )}
      {status === 'pagado' && (
        <>
          <label className="checkout__field">
            <span className="pdp__label">Número de seguimiento (opcional)</span>
            <input name="tracking_code" maxLength={60} placeholder="Ej.: el número de envío de DAC" />
          </label>
          <button type="submit" name="action" value="enviado" className="btn btn--dark btn--block" disabled={pending}>
            Marcar como enviado
          </button>
        </>
      )}
      {state.error && (
        <p className="checkout__message" role="alert">
          {state.error}
        </p>
      )}
      {state.ok && (
        <p className="cart-summary__note" role="status">
          {state.ok}
        </p>
      )}
    </form>
  );
}
