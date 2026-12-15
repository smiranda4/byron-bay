'use client';

import { useActionState, useRef } from 'react';
import { createProductAction, type FormState } from '@/app/admin/actions';
import ActionMessage from './ActionMessage';

export default function NewProductForm({ categories }: { categories: { slug: string; plural: string }[] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(async (prev, formData) => {
    const result = await createProductAction(prev, formData);
    if (result.ok && ref.current) ref.current.open = false;
    return result;
  }, {});

  return (
    <>
      <details className="admin__new" ref={ref}>
        <summary className="btn btn--outline">+ Nuevo producto</summary>
        <form action={action} className="admin__product">
          <div className="admin__product-fields">
            <label className="checkout__field">
              <span className="pdp__label">Nombre</span>
              <input name="name" required maxLength={80} placeholder="Ej.: Buzo / Cuello alto" />
            </label>
            <label className="checkout__field">
              <span className="pdp__label">Nombre corto</span>
              <input name="short_name" maxLength={40} placeholder="Ej.: Cuello alto" />
            </label>
            <label className="checkout__field">
              <span className="pdp__label">Categoría</span>
              <select name="type" defaultValue={categories[0]?.slug} required>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.plural}
                  </option>
                ))}
              </select>
            </label>
            <label className="checkout__field">
              <span className="pdp__label">Precio ($, IVA incluido)</span>
              <input name="price" type="number" inputMode="numeric" min={1} step={1} required />
            </label>
          </div>
          <label className="checkout__field">
            <span className="pdp__label">Descripción</span>
            <textarea name="description" rows={3} maxLength={1000} />
          </label>
          <div className="admin__product-foot">
            <button type="submit" className="btn btn--dark" disabled={pending}>
              {pending ? 'Creando…' : 'Crear producto'}
            </button>
            <span className="cart-summary__note">Se crea oculto. Después le agregás colores con foto.</span>
          </div>
        </form>
      </details>
      <ActionMessage state={state} />
    </>
  );
}
