'use client';

import { startTransition, useActionState } from 'react';
import { deleteProductAction, type FormState } from '@/app/admin/actions';
import ActionMessage from './ActionMessage';
import ConfirmButton from './ConfirmButton';

export default function DeleteProduct({ slug, name }: { slug: string; name: string }) {
  const [state, action, pending] = useActionState<FormState>(deleteProductAction.bind(null, slug), {});
  return (
    <div className="admin__delete">
      <ConfirmButton label="Quitar producto" confirmLabel={`Sí, quitar ${name}`} pending={pending} onConfirm={() => startTransition(() => action())} />
      <ActionMessage state={state} />
    </div>
  );
}
