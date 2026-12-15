import { formatPrice } from '@/lib/format';
import { FREE_SHIPPING_FROM } from '@/lib/shipping';

/** "Te faltan $ 1.200 para el envío gratis", con una barra de progreso. */
export default function FreeShippingBar({ subtotal }: { subtotal: number }) {
  if (FREE_SHIPPING_FROM <= 0) return null;
  const missing = FREE_SHIPPING_FROM - subtotal;
  const percent = Math.min(100, Math.round((subtotal / FREE_SHIPPING_FROM) * 100));
  return (
    <div className="free-ship">
      <p className="free-ship__text">
        {missing > 0 ? (
          <>
            Te faltan <strong>{formatPrice(missing)}</strong> para el envío gratis.
          </>
        ) : (
          <strong>¡Tenés envío gratis a todo el país!</strong>
        )}
      </p>
      <div className="free-ship__track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Avance hacia el envío gratis">
        <div className="free-ship__fill" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
