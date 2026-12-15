'use client';

import Image from 'next/image';
import { useActionState } from 'react';
import { productAction, type FormState } from '@/app/admin/actions';
import type { AdminProduct } from '@/lib/admin-data';
import ActionMessage from './ActionMessage';
import ColorManager from './ColorManager';
import DeleteProduct from './DeleteProduct';

export default function ProductEditor({ product, categories }: { product: AdminProduct; categories: { slug: string; plural: string }[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(productAction.bind(null, product.slug), {});
  const sizes = product.sizes;

  return (
    <div className="admin__product">
      <form action={action} className="admin__product-form">
        <div className="admin__product-head">
          <h2 className="admin__product-title">{product.name}</h2>
          <label className="admin__toggle">
            <input type="checkbox" name="active" defaultChecked={product.active} />
            <span>Visible en la tienda</span>
          </label>
        </div>

        <div className="admin__product-fields">
          <label className="checkout__field">
            <span className="pdp__label">Nombre</span>
            <input name="name" defaultValue={product.name} required maxLength={80} />
          </label>
          <label className="checkout__field">
            <span className="pdp__label">Nombre corto</span>
            <input name="short_name" defaultValue={product.short_name} required maxLength={40} />
          </label>
          <label className="checkout__field">
            <span className="pdp__label">Precio ($, IVA incluido)</span>
            <input name="price" type="number" inputMode="numeric" min={1} step={1} defaultValue={product.price} required />
          </label>
          <label className="checkout__field">
            <span className="pdp__label">Categoría</span>
            <select name="type" defaultValue={product.type}>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.plural}
                </option>
              ))}
            </select>
          </label>
          <label className="checkout__field">
            <span className="pdp__label">Etiqueta (opcional)</span>
            <input name="badge" defaultValue={product.badge ?? ''} placeholder="Ej.: Más vendido" maxLength={40} />
          </label>
        </div>

        <label className="checkout__field">
          <span className="pdp__label">Descripción</span>
          <textarea name="description" rows={3} maxLength={1000} defaultValue={product.description} />
        </label>

        {product.colors.length > 0 && (
          <table className="admin__table admin__stock">
            <thead>
              <tr>
                <th>Color</th>
                {sizes.map((s) => (
                  <th key={s}>Stock {s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {product.colors.map((c) => (
                <tr key={c.slug}>
                  <td>
                    <span className="admin__color">
                      <Image src={c.image} alt="" width={40} height={40} />
                      {c.name}
                    </span>
                  </td>
                  {c.variants.map((v) => (
                    <td key={v.id}>
                      <input
                        name={`stock:${v.id}`}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        defaultValue={v.stock}
                        aria-label={`Stock ${c.name} talle ${v.size}`}
                        className={v.stock === 0 ? 'is-zero' : undefined}
                      />
                      {v.waiting > 0 && (
                        <span className="admin__waiting">
                          {v.waiting} {v.waiting === 1 ? 'espera' : 'esperan'} aviso
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="admin__product-foot">
          <button type="submit" className="btn btn--dark" disabled={pending}>
            {pending ? 'Guardando…' : 'Guardar cambios'}
          </button>
          <ActionMessage state={state} />
        </div>
      </form>
      <ColorManager product={product} />
      <DeleteProduct slug={product.slug} name={product.name} />
    </div>
  );
}
