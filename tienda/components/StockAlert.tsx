'use client';

import { useState, useTransition } from 'react';
import { stockAlertAction } from '@/app/productos/actions';
import { variantId, type Product, type ProductColor, type Size } from '@/lib/catalog';

/** "Avisame cuando vuelva" para los talles agotados del color elegido. */
export default function StockAlert({ product, color }: { product: Product; color: ProductColor }) {
  const out = product.sizes.filter((s) => color.stock[s] === 0);
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<Size | ''>('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [pending, startTransition] = useTransition();

  if (out.length === 0) return null;
  const chosen = out.length === 1 ? out[0] : size;

  if (done) return <p className="stock-alert__done" role="status">{done}</p>;
  if (!open)
    return (
      <button type="button" className="link-button stock-alert__toggle" onClick={() => setOpen(true)}>
        ¿No hay tu talle? Te avisamos cuando vuelva
      </button>
    );

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!chosen) return setError('Elegí el talle.');
    startTransition(async () => {
      const result = await stockAlertAction(variantId(product, color, chosen), email);
      if (result.ok) setDone(`Listo. Te escribimos a ${email.trim()} cuando vuelva el talle ${chosen} en ${color.name}.`);
      else setError(result.error ?? 'No pudimos anotarte.');
    });
  }

  return (
    <form className="stock-alert" onSubmit={submit} noValidate>
      <p className="stock-alert__title">
        Avisame cuando vuelva {out.length === 1 ? `el talle ${out[0]}` : 'mi talle'} en {color.name}
      </p>
      <div className="stock-alert__row">
        {out.length > 1 && (
          <select value={size} onChange={(e) => setSize(e.target.value as Size)} aria-label="Talle">
            <option value="" disabled>
              Talle
            </option>
            {out.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        )}
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError('');
          }}
          placeholder="Tu email"
          autoComplete="email"
          aria-label="Tu email"
          aria-invalid={!!error}
          required
        />
        <button type="submit" className="btn btn--outline" disabled={pending}>
          {pending ? '…' : 'Avisame'}
        </button>
      </div>
      {error && (
        <span className="pdp__error" role="alert">
          {error}
        </span>
      )}
    </form>
  );
}
