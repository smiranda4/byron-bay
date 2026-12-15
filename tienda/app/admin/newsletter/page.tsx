import type { Metadata } from 'next';
import { Suspense } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import { requireAdmin } from '@/lib/admin-auth';
import { listSubscribers } from '@/lib/newsletter';

export const metadata: Metadata = { title: 'Newsletter' };

const dateFormat = new Intl.DateTimeFormat('es-UY', { dateStyle: 'medium', timeZone: 'America/Montevideo' });

export default function NewsletterPage() {
  return (
    <section className="admin__page">
      <AdminNav current="newsletter" />
      <Suspense fallback={<p>Cargando…</p>}>
        <Subscribers />
      </Suspense>
    </section>
  );
}

async function Subscribers() {
  await requireAdmin();
  const all = await listSubscribers();
  const active = all.filter((s) => !s.unsubscribed_at);
  return (
    <div className="admin__products">
      <div className="admin__product-foot">
        <p>
          <strong>{active.length}</strong> {active.length === 1 ? 'persona anotada' : 'personas anotadas'}
          {all.length > active.length && ` (${all.length - active.length} se dieron de baja)`}.
        </p>
        {active.length > 0 && (
          <a href="/admin/newsletter/exportar" className="link-button" download>
            Descargar para Excel
          </a>
        )}
      </div>
      <p className="cart-summary__note">
        Se anotan desde el pie de la tienda o al comprar. Para mandarles un mail, descargá la lista y subila a un servicio como Mailchimp o
        Brevo, o a Resend cuando tengas el dominio. Cada mail tiene que llevar un link para darse de baja.
      </p>
      {all.length > 0 && (
        <div className="admin__table-wrap">
          <table className="admin__table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Desde</th>
                <th>Fecha</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {all.slice(0, 300).map((s) => (
                <tr key={s.email}>
                  <td>{s.email}</td>
                  <td>{s.source === 'checkout' ? 'Compra' : 'Pie de la tienda'}</td>
                  <td>{dateFormat.format(new Date(s.created_at))}</td>
                  <td>{s.unsubscribed_at ? 'De baja' : 'Anotado'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
