/** Estrellas de 0 a 5 (admite medias, ej. 4,5). */
export default function Stars({ value, size = 16 }: { value: number; size?: number }) {
  const label = `${value.toLocaleString('es-UY', { maximumFractionDigits: 1 })} de 5 estrellas`;
  return (
    <span className="stars" role="img" aria-label={label} style={{ fontSize: size }}>
      <span className="stars__empty" aria-hidden="true">★★★★★</span>
      <span className="stars__full" aria-hidden="true" style={{ width: `${(Math.max(0, Math.min(5, value)) / 5) * 100}%` }}>
        ★★★★★
      </span>
    </span>
  );
}
