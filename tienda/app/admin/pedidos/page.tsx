import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import StatusBadge, { STATUS_LABELS } from '@/components/admin/StatusBadge';
import { requireAdmin } from '@/lib/admin-auth';
import { countOrders, listOrders, ORDER_STATUSES, type OrderStatus } from '@/lib/admin-data';
import { formatPrice } from '@/lib/format';
import { orderLabel, SHIPPING } from '@/lib/shipping';

export const metadata: Metadata = { title: 'Pedidos' };

type SearchParams = Promise<{ estado?: string }>;

const dateFormat = new Intl.DateTimeFormat('es-UY', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'America/Montevideo',
});

export default function OrdersPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <section className="admin__page">
      <AdminNav current="pedidos" />
      <Suspense fallback={<p>Cargando pedidos…</p>}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

async function Orders({ searchParams }: { searchParams: SearchParams }) {
  await requireAdmin();
  const { estado } = await searchParams;
  const status = ORDER_STATUSES.includes(estado as OrderStatus) ? (estado as OrderStatus) : undefined;
  const [orders, counts] = await Promise.all([listOrders(status), countOrders()]);

  return (
    <>
      <div className="filters">
        <Link href="/admin/pedidos" className={`chip${!status ? ' is-active' : ''}`}>
          Todos
        </Link>
        {ORDER_STATUSES.map((s) => (
          <Link key={s} href={`/admin/pedidos?estado=${s}`} className={`chip${status === s ? ' is-active' : ''}`}>
            {STATUS_LABELS[s]} ({counts[s]})
          </Link>
        ))}
        <a href={`/admin/pedidos/exportar${status ? `?estado=${status}` : ''}`} className="link-button admin__export" download>
          Descargar para Excel
        </a>
      </div>

      {orders.length === 0 ? (
        <p className="admin__empty">No hay pedidos{status ? ` en "${STATUS_LABELS[status].toLowerCase()}"` : ''}.</p>
      ) : (
        <div className="admin__table-wrap">
          <table className="admin__table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Entrega</th>
                <th>Prendas</th>
                <th>Total</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/admin/pedidos/${o.id}`}>{orderLabel(o.number)}</Link>
                  </td>
                  <td>{dateFormat.format(new Date(o.created_at))}</td>
                  <td>{o.customer_name}</td>
                  <td>{SHIPPING[o.shipping_method]?.label ?? o.shipping_method}</td>
                  <td>{o.item_count}</td>
                  <td>{formatPrice(o.total)}</td>
                  <td>
                    <StatusBadge status={o.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
