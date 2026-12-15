const formatter = new Intl.NumberFormat('es-UY', {
  style: 'currency',
  currency: 'UYU',
  maximumFractionDigits: 0,
});

/** $ 2.890 */
export function formatPrice(amount: number): string {
  return formatter.format(amount);
}
