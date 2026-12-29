'use client';

import { createContext, useContext } from 'react';

// El monto del envío gratis que se eligió en el admin, para el carrito, el
// checkout y la barra de arriba. Lo carga components/ShopSettingsProvider.tsx.
const FreeShippingContext = createContext(0);

export function FreeShippingProvider({ value, children }: { value: number; children: React.ReactNode }) {
  return <FreeShippingContext.Provider value={value}>{children}</FreeShippingContext.Provider>;
}

/** Envío gratis desde este monto; 0 = no se ofrece. */
export function useFreeShippingFrom(): number {
  return useContext(FreeShippingContext);
}
