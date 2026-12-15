import { requireAdmin } from '@/lib/admin-auth';
import { listSubscribers, unsubscribeUrl } from '@/lib/newsletter';
import { toXlsx } from '@/lib/xlsx';

// Lista de anotados para subir a un servicio de mails. Incluye el link de
// baja de cada uno, para poner en el pie del mail.

const dateFormat = new Intl.DateTimeFormat('sv-SE', { dateStyle: 'short', timeZone: 'America/Montevideo' });

export async function GET() {
  await requireAdmin();
  const active = (await listSubscribers()).filter((s) => !s.unsubscribed_at);
  const file = toXlsx(
    'Newsletter',
    ['Email', 'Desde', 'Fecha', 'Link de baja'],
    active.map((s) => [s.email, s.source === 'checkout' ? 'Compra' : 'Pie de la tienda', dateFormat.format(new Date(s.created_at)), unsubscribeUrl(s.email)]),
    [32, 18, 12, 90],
  );
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Montevideo' }).format(new Date());
  return new Response(file, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="newsletter-${today}.xlsx"`,
      'Cache-Control': 'no-store',
    },
  });
}
