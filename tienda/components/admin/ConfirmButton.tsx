'use client';

import { useState } from 'react';

/** Botón de borrar en dos pasos, sin ventanas emergentes. */
export default function ConfirmButton({
  label,
  confirmLabel,
  pending,
  onConfirm,
}: {
  label: string;
  confirmLabel: string;
  pending: boolean;
  onConfirm: () => void;
}) {
  const [asking, setAsking] = useState(false);
  if (pending) return <span className="cart-summary__note">Quitando…</span>;
  if (!asking)
    return (
      <button type="button" className="link-button admin__danger" onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  return (
    <span className="admin__confirm">
      <button
        type="button"
        className="link-button admin__danger"
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
      >
        {confirmLabel}
      </button>
      <button type="button" className="link-button" onClick={() => setAsking(false)}>
        No
      </button>
    </span>
  );
}
