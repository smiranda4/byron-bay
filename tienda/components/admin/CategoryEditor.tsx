'use client';

import { startTransition, useActionState, useState } from 'react';
import { categoryAction, deleteCategoryAction, type FormState } from '@/app/admin/actions';
import type { AdminCategory } from '@/lib/admin-data';
import ActionMessage from './ActionMessage';
import ConfirmButton from './ConfirmButton';

/** Filas vacías de más en la guía de talles, para sumar medidas. */
const EXTRA_ROWS = 2;

export default function CategoryEditor({ category }: { category: AdminCategory }) {
  const [state, action, pending] = useActionState<FormState, FormData>(categoryAction.bind(null, category.slug), {});
  const [deleteState, deleteAction, deleting] = useActionState<FormState>(deleteCategoryAction.bind(null, category.slug), {});
  // La tabla de medidas sigue a los talles que se escriben, sin esperar a guardar.
  const [sizesText, setSizesText] = useState(category.sizes.join(', '));
  const sizes = [...new Set(sizesText.split(/[,;]/).map((s) => s.trim()).filter(Boolean).map((s) => (s.length <= 3 ? s.toUpperCase() : s)))].slice(0, 8);
  const rows = [...category.chart, ...Array.from({ length: EXTRA_ROWS }, () => ({ label: '', values: {} as Record<string, number | null> }))];

  return (
    <div className="admin__product">
      <form action={action} className="admin__product-form">
        <div className="admin__product-head">
          <h2 className="admin__product-title">{category.plural}</h2>
          <span className="cart-summary__note">
            {category.products === 0 ? 'Sin productos' : category.products === 1 ? '1 producto' : `${category.products} productos`}
          </span>
        </div>

        <div className="admin__product-fields">
          <label className="checkout__field">
            <span className="pdp__label">Título (menú Pilchas)</span>
            <input name="plural" defaultValue={category.plural} required maxLength={40} placeholder="Ej.: Remeras" />
          </label>
          <label className="checkout__field">
            <span className="pdp__label">Nombre de una prenda (filtros)</span>
            <input name="name" defaultValue={category.name} required maxLength={60} placeholder="Ej.: Remera" />
          </label>
          <label className="checkout__field">
            <span className="pdp__label">Talles, separados por coma</span>
            <input name="sizes" value={sizesText} onChange={(e) => setSizesText(e.target.value)} required maxLength={200} placeholder="Ej.: S, M, L o Único" />
          </label>
          <label className="checkout__field">
            <span className="pdp__label">Orden</span>
            <input name="position" type="number" inputMode="numeric" step={1} defaultValue={category.position} />
          </label>
        </div>

        <div className="admin__table-wrap">
          <p className="pdp__label">Guía de talles (cm, prenda en plano). Dejala vacía si no lleva.</p>
          <table className="admin__table admin__stock admin__chart">
            <thead>
              <tr>
                <th>Medida</th>
                {sizes.map((s) => (
                  <th key={s}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i}>
                  <td>
                    <input name={`chart_label_${i}`} defaultValue={row.label} maxLength={40} placeholder={i === 0 ? 'Ej.: Ancho' : 'Otra medida'} aria-label={`Medida ${i + 1}`} />
                  </td>
                  {sizes.map((s) => (
                    <td key={s}>
                      <input
                        name={`chart_${i}_${s}`}
                        inputMode="decimal"
                        defaultValue={row.values[s] ?? ''}
                        maxLength={6}
                        aria-label={`Medida ${i + 1}, talle ${s}`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="cart-summary__note">
          Si sumás un talle, aparece en cada producto de esta categoría con stock 0 para que lo cargues en Productos. Si sacás uno,
          deja de mostrarse en la tienda (los pedidos viejos no cambian).
        </p>

        <div className="admin__product-foot">
          <button type="submit" className="btn btn--dark" disabled={pending}>
            {pending ? 'Guardando…' : 'Guardar cambios'}
          </button>
          <ActionMessage state={state} />
        </div>
      </form>
      {category.products === 0 && (
        <div className="admin__delete">
          <ConfirmButton
            label="Borrar categoría"
            confirmLabel={`Sí, borrar ${category.plural}`}
            pending={deleting}
            onConfirm={() => startTransition(() => deleteAction())}
          />
          <ActionMessage state={deleteState} />
        </div>
      )}
    </div>
  );
}
