import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import WithdrawalHandled from '@/components/admin/WithdrawalHandled';
import { requireAdmin } from '@/lib/admin-auth';
import { orderLabel } from '@/lib/shipping';
import { listWithdrawals } from '@/lib/withdrawals';

export const metadata: Metadata = { title: 'Arrepentimientos' };

const dateFormat = new Intl.DateTimeFormat('es-UY', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Montevideo' });

export default function WithdrawalsPage() {
  return (
    <section className="admin__page">
      <AdminNav current="arrepentimientos" />
      <Suspense fallback={<p>Cargando…</p>}>
        <Withdrawals />
      </Suspense>
    </section>
  );
}

async function Withdrawals() {
  await requireAdmin();
  const rows = await listWithdrawals();
  if (rows.length === 0) return <p className="admin__empty">Nadie pidió arrepentirse de una compra.</p>;
  return (
    <div className="admin__table-wrap">
      <table className="admin__table">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Cliente</th>
            <th>Pedido</th>
            <th>Comentario</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((w) => (
            <tr key={w.id}>
              <td>{dateFormat.format(new Date(w.created_at))}</td>
              <td>
                {w.customer_name}
                <br />
                <a href={`mailto:${w.email}`}>{w.email}</a>
                {w.phone ? ` · ${w.phone}` : ''}
              </td>
              <td>
                {w.order_id && w.order_number ? (
                  <Link href={`/admin/pedidos/${w.order_id}`}>{orderLabel(w.order_number)}</Link>
                ) : w.order_number ? (
                  `${orderLabel(w.order_number)} (no coincide el email)`
                ) : (
                  '—'
                )}
              </td>
              <td>{w.reason ?? '—'}</td>
              <td>{w.handled_at ? `Atendido ${dateFormat.format(new Date(w.handled_at))}` : <WithdrawalHandled id={w.id} />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
