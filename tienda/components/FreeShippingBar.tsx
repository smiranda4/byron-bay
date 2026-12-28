import { formatPrice } from '@/lib/format';
import { useFreeShippingFrom } from './ShopSettings';

/** "Te faltan $ 1.200 para el envío gratis", con una barra de progreso. */
export default function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const freeFrom = useFreeShippingFrom();
  if (freeFrom <= 0) return null;
  const missing = freeFrom - subtotal;
  const percent = Math.min(100, Math.round((subtotal / freeFrom) * 100));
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
