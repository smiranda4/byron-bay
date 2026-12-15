import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import { requireAdmin } from '@/lib/admin-auth';
import { formatPrice } from '@/lib/format';
import { getStats } from '@/lib/stats';

export const metadata: Metadata = { title: 'Resumen' };

const monthName = new Intl.DateTimeFormat('es-UY', { month: 'long', timeZone: 'America/Montevideo' });
const dayLabel = new Intl.DateTimeFormat('es-UY', { day: 'numeric', month: 'short', timeZone: 'UTC' });

export default function SummaryPage() {
  return (
    <section className="admin__page">
      <AdminNav current="resumen" />
      <Suspense fallback={<p>Cargando…</p>}>
        <Summary />
      </Suspense>
    </section>
  );
}

function change(now: number, before: number): string | null {
  if (!before) return null;
  const pct = Math.round(((now - before) / before) * 100);
  return `${pct >= 0 ? '+' : '−'}${Math.abs(pct)} % que el mes pasado`;
}

async function Summary() {
  await requireAdmin();
  const s = await getStats();
  const month = monthName.format(new Date());
  const maxDay = Math.max(...s.days.map((d) => d.sales), 1);
  const maxSeller = Math.max(...s.topSellers.map((t) => t.units), 1);

  return (
    <div className="admin__products">
      <div className="stats__tiles">
        <div className="stats__tile">
          <p className="pdp__label">Ventas de {month}</p>
          <p className="stats__value">{formatPrice(s.month.sales)}</p>
          <p className="stats__note">{change(s.month.sales, s.lastMonth.sales) ?? `Mes pasado: ${formatPrice(s.lastMonth.sales)}`}</p>
        </div>
        <div className="stats__tile">
          <p className="pdp__label">Pedidos pagados</p>
          <p className="stats__value">{s.month.orders}</p>
          <p className="stats__note">{s.month.units} prendas</p>
        </div>
        <div className="stats__tile">
          <p className="pdp__label">Ticket promedio</p>
          <p className="stats__value">{formatPrice(s.month.average)}</p>
          <p className="stats__note">Por pedido, con envío</p>
        </div>
        <Link href="/admin/pedidos?estado=pendiente" className="stats__tile">
          <p className="pdp__label">Sin pagar</p>
          <p className="stats__value">{s.pending}</p>
          <p className="stats__note">Ver pedidos →</p>
        </Link>
      </div>

      <section className="stats__block" aria-labelledby="days-title">
        <h2 className="pdp__label" id="days-title">
          Ventas de los últimos 30 días
        </h2>
        <div className="stats__days" role="img" aria-label="Ventas por día de los últimos 30 días (detalle en la tabla de abajo)">
          {s.days.map((d) => (
            <div key={d.day} className="stats__day" title={`${dayLabel.format(new Date(d.day))}: ${formatPrice(d.sales)}`}>
              <span style={{ height: `${(d.sales / maxDay) * 100}%` }} />
            </div>
          ))}
        </div>
        <div className="stats__axis">
          <span>{dayLabel.format(new Date(s.days[0].day))}</span>
          <span>Hoy</span>
        </div>
        <details className="stats__table">
          <summary className="link-button">Ver como tabla</summary>
          <table className="admin__table">
            <thead>
              <tr>
                <th>Día</th>
                <th>Ventas</th>
              </tr>
            </thead>
            <tbody>
              {s.days
                .filter((d) => d.sales > 0)
                .map((d) => (
                  <tr key={d.day}>
                    <td>{dayLabel.format(new Date(d.day))}</td>
                    <td>{formatPrice(d.sales)}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </details>
      </section>

      <div className="stats__cols">
        <section className="stats__block" aria-labelledby="top-title">
          <h2 className="pdp__label" id="top-title">
            Más vendidos (últimos 90 días)
          </h2>
          {s.topSellers.length === 0 ? (
            <p className="admin__empty">Todavía no hay ventas pagadas.</p>
          ) : (
            <ol className="stats__bars">
              {s.topSellers.map((t) => (
                <li key={t.name}>
                  <span className="stats__bar-label">{t.name}</span>
                  <span className="stats__bar">
                    <span style={{ width: `${(t.units / maxSeller) * 100}%` }} />
                  </span>
                  <span className="stats__bar-value">
                    {t.units} · {formatPrice(t.sales)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="stats__block" aria-labelledby="low-title">
          <h2 className="pdp__label" id="low-title">
            Stock bajo (2 o menos)
          </h2>
          {s.lowStock.length === 0 ? (
            <p className="admin__empty">Todo con stock.</p>
          ) : (
            <table className="admin__table">
              <tbody>
                {s.lowStock.map((v) => (
                  <tr key={v.id}>
                    <td>
                      {v.product} · {v.color} · {v.size}
                    </td>
                    <td className={v.stock === 0 ? 'admin__danger' : undefined}>{v.stock === 0 ? 'Agotado' : `Quedan ${v.stock}`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <Link href="/admin/productos" className="link-button">
            Cargar stock
          </Link>
        </section>
      </div>
    </div>
  );
}
