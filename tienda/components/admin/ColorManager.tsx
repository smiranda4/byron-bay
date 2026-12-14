'use client';

import Image from 'next/image';
import { startTransition, useActionState, useRef } from 'react';
import { addColorAction, colorPhotoAction, deleteColorAction, type FormState } from '@/app/admin/actions';
import type { AdminProduct } from '@/lib/admin-data';
import { withResizedPhoto } from '@/lib/resize-photo';
import ActionMessage from './ActionMessage';
import ConfirmButton from './ConfirmButton';

type Color = AdminProduct['colors'][number];

function ColorRow({ slug, color }: { slug: string; color: Color }) {
  const [photoState, photoAction, photoPending] = useActionState<FormState, FormData>(
    async (prev, formData) => colorPhotoAction(slug, color.slug, prev, await withResizedPhoto(formData)),
    {},
  );
  const [deleteState, deleteAction, deletePending] = useActionState<FormState>(deleteColorAction.bind(null, slug, color.slug), {});

  return (
    <li className="admin__color-row">
      <span className="admin__color">
        <Image src={color.image} alt="" width={56} height={56} />
        <span className="admin__swatch" style={{ background: color.hex }} aria-hidden />
        {color.name}
      </span>
      <form action={photoAction} className="admin__inline">
        <label className="link-button admin__file">
          {photoPending ? 'Subiendo…' : 'Cambiar foto'}
          <input
            type="file"
            name="photo"
            accept="image/jpeg,image/png,image/webp"
            className="visually-hidden"
            disabled={photoPending}
            onChange={(e) => e.currentTarget.form?.requestSubmit()}
          />
        </label>
      </form>
      <ConfirmButton
        label="Quitar"
        confirmLabel={`Sí, quitar ${color.name}`}
        pending={deletePending}
        onConfirm={() => startTransition(() => deleteAction())}
      />
      <ActionMessage state={photoState.error || photoState.ok ? photoState : deleteState} />
    </li>
  );
}

export default function ColorManager({ product }: { product: AdminProduct }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<FormState, FormData>(async (prev, formData) => {
    const result = await addColorAction(product.slug, prev, await withResizedPhoto(formData));
    if (result.ok) formRef.current?.reset();
    return result;
  }, {});

  return (
    <div className="admin__colors">
      <p className="pdp__label">Colores y fotos</p>
      {product.colors.length === 0 ? (
        <p className="cart-summary__note">Todavía no tiene colores: no aparece en la tienda hasta que agregues uno.</p>
      ) : (
        <ul className="admin__color-list">
          {product.colors.map((c) => (
            <ColorRow key={`${c.slug}:${c.image}`} slug={product.slug} color={c} />
          ))}
        </ul>
      )}

      <form ref={formRef} action={action} className="admin__add-color">
        <label className="checkout__field">
          <span className="pdp__label">Nuevo color</span>
          <input name="name" placeholder="Ej.: Verde oliva" maxLength={40} required />
        </label>
        <label className="checkout__field admin__hex">
          <span className="pdp__label">Tono</span>
          <input name="hex" type="color" defaultValue="#6b4a33" />
        </label>
        <label className="checkout__field">
          <span className="pdp__label">Foto</span>
          <input name="photo" type="file" accept="image/jpeg,image/png,image/webp" required />
        </label>
        <button type="submit" className="btn btn--outline" disabled={pending}>
          {pending ? 'Subiendo…' : 'Agregar color'}
        </button>
      </form>
      <ActionMessage state={state} />
    </div>
  );
}
