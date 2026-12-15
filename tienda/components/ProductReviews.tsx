import Image from 'next/image';
import Stars from './Stars';
import type { ProductReviews as Data } from '@/lib/reviews';

const dateFormat = new Intl.DateTimeFormat('es-UY', { month: 'long', year: 'numeric', timeZone: 'America/Montevideo' });

export default function ProductReviews({ data }: { data: Data }) {
  if (data.count === 0) return null;
  return (
    <section className="collection product-reviews" aria-labelledby="reviews-title">
      <div className="product-reviews__head">
        <h2 className="h2" id="reviews-title">
          Reseñas
        </h2>
        <p className="product-reviews__summary">
          <Stars value={data.average} size={20} />
          <span>
            {data.average.toLocaleString('es-UY', { maximumFractionDigits: 1 })} · {data.count} {data.count === 1 ? 'reseña' : 'reseñas'}
          </span>
        </p>
      </div>
      <ul className="product-reviews__list">
        {data.reviews.map((r) => (
          <li key={r.id} className="review">
            {r.photo && (
              <a href={r.photo} target="_blank" rel="noopener noreferrer" className="review__photo">
                <Image src={r.photo} alt={`Foto de ${r.author_name}`} fill sizes="(max-width: 899px) 50vw, 25vw" />
              </a>
            )}
            <Stars value={r.rating} />
            {r.body && <p className="review__body">{r.body}</p>}
            <p className="review__meta">
              {r.author_name} · Compra verificada · {dateFormat.format(new Date(r.created_at))}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
