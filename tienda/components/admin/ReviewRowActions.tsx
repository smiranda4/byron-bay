'use client';

import { startTransition, useActionState } from 'react';
import { deleteReviewAction, reviewApprovedAction, type FormState } from '@/app/admin/actions';
import ActionMessage from './ActionMessage';
import ConfirmButton from './ConfirmButton';

export default function ReviewRowActions({ id, approved }: { id: number; approved: boolean }) {
  const [toggleState, toggle, toggling] = useActionState<FormState>(reviewApprovedAction.bind(null, id, !approved), {});
  const [deleteState, remove, removing] = useActionState<FormState>(deleteReviewAction.bind(null, id), {});
  return (
    <div className="admin__row-actions">
      <button type="button" className={approved ? 'link-button' : 'btn btn--dark'} disabled={toggling} onClick={() => startTransition(() => toggle())}>
        {approved ? 'Ocultar' : 'Publicar'}
      </button>
      <ConfirmButton label="Borrar" confirmLabel="Sí, borrar" pending={removing} onConfirm={() => startTransition(() => remove())} />
      <ActionMessage state={deleteState.ok || deleteState.error ? deleteState : toggleState} />
    </div>
  );
}
