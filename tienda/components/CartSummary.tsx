'use client';

import { cartSubtotal, type CartItem } from '@/lib/cart';
import { formatPrice } from '@/lib/format';

export default function CartSummary({ items }: { items: CartItem[] }) {
  return (
    <div className="cart-summary">
      <div className="cart-summary__row">
        <span>Subtotal</span>
        <strong>{formatPrice(cartSubtotal(items))}</strong>
      </div>
      <p className="cart-summary__note">Envío y descuentos se calculan al finalizar la compra. Hasta 12 cuotas con Mercado Pago.</p>
      {/* El checkout llega en la etapa 3. */}
      <button type="button" className="btn btn--dark btn--block" disabled title="Disponible próximamente">
        Finalizar compra
      </button>
      <p className="cart-summary__soon">Muy pronto vas a poder pagar acá. Mientras tanto, escribinos por WhatsApp o Instagram.</p>
    </div>
  );
}
