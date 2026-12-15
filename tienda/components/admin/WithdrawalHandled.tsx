'use client';

import { useActionState } from 'react';
import { withdrawalHandledAction, type FormState } from '@/app/admin/actions';
import ActionMessage from './ActionMessage';

export default function WithdrawalHandled({ id }: { id: string }) {
  const [state, action, pending] = useActionState<FormState>(withdrawalHandledAction.bind(null, id), {});
  return (
    <form action={action}>
      <button type="submit" className="link-button" disabled={pending}>
        Marcar atendido
      </button>
      <ActionMessage state={state} />
    </form>
  );
}
