'use client';

import { useActionState, useRef } from 'react';
import { createCategoryAction, type FormState } from '@/app/admin/actions';
import ActionMessage from './ActionMessage';

export default function NewCategoryForm() {
  const ref = useRef<HTMLDetailsElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(async (prev, formData) => {
    const result = await createCategoryAction(prev, formData);
    if (result.ok && ref.current) ref.current.open = false;
    return result;
  }, {});

  return (
    <>
      <details className="admin__new" ref={ref}>
        <summary className="btn btn--outline">+ Nueva categoría</summary>
        <form action={action} className="admin__product">
          <div className="admin__product-fields">
            <label className="checkout__field">
              <span className="pdp__label">Título (menú Pilchas)</span>
              <input name="plural" required maxLength={40} placeholder="Ej.: Remeras" />
            </label>
            <label className="checkout__field">
              <span className="pdp__label">Nombre de una prenda (filtros)</span>
              <input name="name" required maxLength={60} placeholder="Ej.: Remera" />
            </label>
            <label className="checkout__field">
              <span className="pdp__label">Talles, separados por coma</span>
              <input name="sizes" required maxLength={200} defaultValue="S, M, L" placeholder="Ej.: S, M, L o Único" />
            </label>
          </div>
          <div className="admin__product-foot">
            <button type="submit" className="btn btn--dark" disabled={pending}>
              {pending ? 'Creando…' : 'Crear categoría'}
            </button>
            <span className="cart-summary__note">La guía de talles se carga después, en la categoría.</span>
          </div>
        </form>
      </details>
      <ActionMessage state={state} />
    </>
  );
}
