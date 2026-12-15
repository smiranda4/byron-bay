'use client';

import { useEffect } from 'react';
import { cart } from '@/lib/cart';

/** Vacía el carrito cuando el pedido ya quedó guardado. */
export default function ClearCart() {
  useEffect(() => cart.clear(), []);
  return null;
}
