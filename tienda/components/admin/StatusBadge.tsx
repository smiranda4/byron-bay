import type { OrderStatus } from '@/lib/admin-data';

const LABELS: Record<OrderStatus, string> = { pendiente: 'Sin pagar', pagado: 'Pagado', enviado: 'Enviado', cancelado: 'Cancelado' };

export default function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`admin__status admin__status--${status}`}>{LABELS[status]}</span>;
}

export { LABELS as STATUS_LABELS };
