import type { Metadata } from 'next';
import { Suspense } from 'react';
import UnsubscribeButton from '@/components/UnsubscribeButton';
import { validUnsubscribe } from '@/lib/newsletter';

export const metadata: Metadata = { title: 'Darte de baja', robots: { index: false } };

type SearchParams = Promise<{ email?: string; firma?: string }>;

export default function UnsubscribePage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <article className="legal">
      <h1 className="h2">Newsletter</h1>
      <Suspense fallback={<p>Un momento…</p>}>
        <Content searchParams={searchParams} />
      </Suspense>
    </article>
  );
}

// La baja se confirma con un botón: algunos programas de mail abren los
// links solos para revisarlos, y eso no tiene que dar de baja a nadie.
async function Content({ searchParams }: { searchParams: SearchParams }) {
  const { email = '', firma = '' } = await searchParams;
  if (!email || !firma || !validUnsubscribe(email, firma)) {
    return <p>El link no es válido. Si querés darte de baja, respondé cualquiera de nuestros mails y lo hacemos a mano.</p>;
  }
  return (
    <>
      <p>¿Querés que {email} deje de recibir novedades de Byron Bay?</p>
      <UnsubscribeButton email={email} signature={firma} />
    </>
  );
}
