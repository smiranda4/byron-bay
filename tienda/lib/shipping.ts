// Formas de entrega y costos. EJEMPLO: completar con los costos reales.

export type ShippingMethod = 'montevideo' | 'interior' | 'retiro';

export const SHIPPING: Record<ShippingMethod, { label: string; detail: string; cost: number }> = {
  montevideo: { label: 'Envío en Montevideo', detail: 'Te llega en 24 a 48 h hábiles.', cost: 190 },
  interior: { label: 'Envío al interior', detail: 'Por DAC, a domicilio o retiro en agencia. 48 a 72 h hábiles.', cost: 250 },
  retiro: { label: 'Retiro sin costo', detail: 'Coordinamos por WhatsApp el lugar y el horario.', cost: 0 },
};

export const SHIPPING_METHODS = Object.keys(SHIPPING) as ShippingMethod[];

export const DEPARTAMENTOS = [
  'Artigas', 'Canelones', 'Cerro Largo', 'Colonia', 'Durazno', 'Flores', 'Florida', 'Lavalleja',
  'Maldonado', 'Paysandú', 'Río Negro', 'Rivera', 'Rocha', 'Salto', 'San José', 'Soriano',
  'Tacuarembó', 'Treinta y Tres',
] as const;

export function shippingCost(method: ShippingMethod): number {
  return SHIPPING[method].cost;
}

/** Número de pedido para mostrar: "BB-1001". */
export function orderLabel(number: number): string {
  return `BB-${number}`;
}
