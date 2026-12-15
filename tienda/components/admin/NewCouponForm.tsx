'use client';

import { useActionState, useRef, useState } from 'react';
import { createCouponAction, type FormState } from '@/app/admin/actions';
import ActionMessage from './ActionMessage';

export default function NewCouponForm() {
  const ref = useRef<HTMLDetailsElement>(null);
  const [kind, setKind] = useState<'porcentaje' | 'monto'>('porcentaje');
  const [state, action, pending] = useActionState<FormState, FormData>(async (prev, formData) => {
    const result = await createCouponAction(prev, formData);
    if (result.ok && ref.current) ref.current.open = false;
    return result;
  }, {});

  return (
    <>
      <details className="admin__new" ref={ref}>
        <summary className="btn btn--outline">+ Nuevo cupón</summary>
        <form action={action} className="admin__product">
          <div className="admin__product-fields">
            <label className="checkout__field">
              <span className="pdp__label">Código</span>
              <input name="code" required maxLength={30} placeholder="Ej.: BIENVENIDA10" style={{ textTransform: 'uppercase' }} />
            </label>
            <label className="checkout__field">
              <span className="pdp__label">Tipo</span>
              <select name="kind" value={kind} onChange={(e) => setKind(e.target.value as 'porcentaje' | 'monto')}>
                <option value="porcentaje">Porcentaje (%)</option>
                <option value="monto">Monto fijo ($)</option>
              </select>
            </label>
            <label className="checkout__field">
              <span className="pdp__label">{kind === 'porcentaje' ? 'Porcentaje' : 'Monto ($)'}</span>
              <input name="value" type="number" inputMode="numeric" min={1} max={kind === 'porcentaje' ? 100 : undefined} step={1} required />
            </label>
            <label className="checkout__field">
              <span className="pdp__label">Compra mínima ($, opcional)</span>
              <input name="min_subtotal" type="number" inputMode="numeric" min={0} step={1} />
            </label>
            <label className="checkout__field">
              <span className="pdp__label">Cantidad de usos (opcional)</span>
              <input name="max_uses" type="number" inputMode="numeric" min={1} step={1} placeholder="Sin límite" />
            </label>
            <label className="checkout__field">
              <span className="pdp__label">Vale hasta (opcional)</span>
              <input name="expires_on" type="date" />
            </label>
          </div>
          <label className="admin__toggle">
            <input type="checkbox" name="first_purchase" />
            Solo para la primera compra de cada cliente
          </label>
          <div className="admin__product-foot">
            <button type="submit" className="btn btn--dark" disabled={pending}>
              {pending ? 'Creando…' : 'Crear cupón'}
            </button>
            <span className="cart-summary__note">Ideas: 10 % en la primera compra, o un código para cada influencer.</span>
          </div>
        </form>
      </details>
      <ActionMessage state={state} />
    </>
  );
}
