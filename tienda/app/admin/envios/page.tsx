import type { Metadata } from 'next';
import { Suspense } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import ShippingSettingsForm from '@/components/admin/ShippingSettingsForm';
import { requireAdmin } from '@/lib/admin-auth';
import { getSettings } from '@/lib/settings';
import { SHIPPING, SHIPPING_METHODS } from '@/lib/shipping';
import { formatPrice } from '@/lib/format';

export const metadata: Metadata = { title: 'Envíos' };

export default function AdminShippingPage() {
  return (
    <section className="admin__page">
      <AdminNav current="envios" />
      <Suspense fallback={<p>Cargando…</p>}>
        <Shipping />
      </Suspense>
    </section>
  );
}

async function Shipping() {
  await requireAdmin();
  const settings = await getSettings();
  return (
    <div className="admin__products">
      <ShippingSettingsForm freeShippingFrom={settings.freeShippingFrom} />
      <div className="admin__product">
        <h2 className="admin__product-title">Costos de envío</h2>
        <ul className="cart-summary__note">
          {SHIPPING_METHODS.map((m) => (
            <li key={m}>
              {SHIPPING[m].label}: {SHIPPING[m].cost ? formatPrice(SHIPPING[m].cost) : 'sin costo'}
            </li>
          ))}
        </ul>
        <p className="cart-summary__note">Por ahora estos se cambian en el código (lib/shipping.ts).</p>
      </div>
    </div>
  );
}
