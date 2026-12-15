'use client';

import { startTransition, useActionState } from 'react';
import { couponActiveAction, deleteCouponAction, type FormState } from '@/app/admin/actions';
import ActionMessage from './ActionMessage';
import ConfirmButton from './ConfirmButton';

export default function CouponRowActions({ code, active }: { code: string; active: boolean }) {
  const [toggleState, toggle, toggling] = useActionState<FormState>(couponActiveAction.bind(null, code, !active), {});
  const [deleteState, remove, removing] = useActionState<FormState>(deleteCouponAction.bind(null, code), {});
  return (
    <div className="admin__row-actions">
      <button type="button" className="link-button" disabled={toggling} onClick={() => startTransition(() => toggle())}>
        {active ? 'Pausar' : 'Activar'}
      </button>
      <ConfirmButton label="Borrar" confirmLabel="Sí, borrar" pending={removing} onConfirm={() => startTransition(() => remove())} />
      <ActionMessage state={deleteState.ok || deleteState.error ? deleteState : toggleState} />
    </div>
  );
}
