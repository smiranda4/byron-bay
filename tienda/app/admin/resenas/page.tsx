import type { Metadata } from 'next';
import { Suspense } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import ReviewRowActions from '@/components/admin/ReviewRowActions';
import Stars from '@/components/Stars';
import { requireAdmin } from '@/lib/admin-auth';
import { listReviews } from '@/lib/reviews';

export const metadata: Metadata = { title: 'Reseñas' };

const dateFormat = new Intl.DateTimeFormat('es-UY', { dateStyle: 'medium', timeZone: 'America/Montevideo' });

export default function ReviewsPage() {
  return (
    <section className="admin__page">
      <AdminNav current="resenas" />
      <Suspense fallback={<p>Cargando reseñas…</p>}>
        <Reviews />
      </Suspense>
    </section>
  );
}

async function Reviews() {
  await requireAdmin();
  const reviews = await listReviews();
  const pending = reviews.filter((r) => !r.approved).length;
  return (
    <div className="admin__products">
      <p className="cart-summary__note">
        Las reseñas las dejan los clientes desde la página de su pedido, cuando está enviado. Se publican en la ficha cuando las aprobás.
        {pending > 0 && ` Hay ${pending} esperando.`}
      </p>
      {reviews.length === 0 ? (
        <p className="admin__empty">Todavía no hay reseñas.</p>
      ) : (
        <div className="admin__table-wrap">
          <table className="admin__table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Producto</th>
                <th>Puntaje</th>
                <th>Reseña</th>
                <th>Foto</th>
                <th>Estado</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => (
                <tr key={r.id}>
                  <td>{dateFormat.format(new Date(r.created_at))}</td>
                  <td>{r.product_name}</td>
                  <td>
                    <Stars value={r.rating} size={14} />
                  </td>
                  <td>
                    <strong>{r.author_name}</strong>
                    {r.body && <p>{r.body}</p>}
                  </td>
                  <td>
                    {r.photo ? (
                      <a href={r.photo} target="_blank" rel="noopener noreferrer">
                        {/* eslint-disable-next-line @next/next/no-img-element -- miniatura del admin */}
                        <img src={r.photo} alt="" className="admin__review-photo" />
                      </a>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>{r.approved ? 'Publicada' : 'Esperando'}</td>
                  <td>
                    <ReviewRowActions id={r.id} approved={r.approved} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
