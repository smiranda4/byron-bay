'use client';

import { useActionState } from 'react';
import { shippingSettingsAction, type FormState } from '@/app/admin/actions';
import ActionMessage from './ActionMessage';

export default function ShippingSettingsForm({ freeShippingFrom }: { freeShippingFrom: number }) {
  const [state, action, pending] = useActionState<FormState, FormData>(shippingSettingsAction, {});
  return (
    <form action={action} className="admin__product">
      <h2 className="admin__product-title">Envío gratis</h2>
      <p className="cart-summary__note">
        Es el monto en prendas (ya con el descuento del cupón) desde el que el envío sale gratis a todo el país. Se muestra en la
        barra de arriba, en la portada y en el carrito, y se usa para calcular el envío en el checkout. Poné 0 para no ofrecerlo.
      </p>
      <div className="admin__product-fields">
        <label className="checkout__field">
          <span className="pdp__label">Envío gratis desde ($)</span>
          <input name="free_shipping_from" type="number" inputMode="numeric" min={0} max={1000000} step={1} required defaultValue={freeShippingFrom} />
        </label>
      </div>
      <button type="submit" className="btn btn--dark" disabled={pending}>
        {pending ? 'Guardando…' : 'Guardar'}
      </button>
      <ActionMessage state={state} />
    </form>
  );
}
