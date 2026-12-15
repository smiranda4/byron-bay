import type { Metadata } from 'next';
import { Suspense } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import CouponRowActions from '@/components/admin/CouponRowActions';
import NewCouponForm from '@/components/admin/NewCouponForm';
import { requireAdmin } from '@/lib/admin-auth';
import { couponLabel, listCoupons } from '@/lib/coupons';
import { formatPrice } from '@/lib/format';

export const metadata: Metadata = { title: 'Cupones' };

const dateFormat = new Intl.DateTimeFormat('es-UY', { dateStyle: 'medium', timeZone: 'UTC' });

export default function CouponsPage() {
  return (
    <section className="admin__page">
      <AdminNav current="cupones" />
      <Suspense fallback={<p>Cargando cupones…</p>}>
        <Coupons />
      </Suspense>
    </section>
  );
}

async function Coupons() {
  await requireAdmin();
  const coupons = await listCoupons();
  return (
    <div className="admin__products">
      <NewCouponForm />
      {coupons.length === 0 ? (
        <p className="admin__empty">Todavía no hay cupones.</p>
      ) : (
        <div className="admin__table-wrap">
          <table className="admin__table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Descuento</th>
                <th>Condiciones</th>
                <th>Usos</th>
                <th>Vence</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.code}>
                  <td>
                    <code>{c.code}</code>
                  </td>
                  <td>{couponLabel(c)}</td>
                  <td>
                    {[c.min_subtotal > 0 && `Desde ${formatPrice(c.min_subtotal)}`, c.first_purchase && 'Solo primera compra']
                      .filter(Boolean)
                      .join(' · ') || '—'}
                  </td>
                  <td>
                    {c.uses}
                    {c.max_uses !== null && ` de ${c.max_uses}`}
                  </td>
                  <td>{c.expires_on ? dateFormat.format(new Date(c.expires_on)) : 'No vence'}</td>
                  <td>{c.active ? 'Activo' : 'Pausado'}</td>
                  <td>
                    <CouponRowActions code={c.code} active={c.active} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="cart-summary__note">
        Los usos cuentan los pedidos pagados. El descuento se aplica sobre las prendas, sin el envío. Borrar un cupón no cambia los pedidos que ya lo usaron.
      </p>
    </div>
  );
}
