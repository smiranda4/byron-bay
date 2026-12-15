import type { Metadata } from 'next';
import Link from 'next/link';
import Pending from '@/components/Pending';
import { BUSINESS, SITE, whatsappUrl } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Cambios y devoluciones',
  description: 'Cómo cambiar el talle, devolver una compra o arrepentirte dentro de los 10 días.',
};

export default function ReturnsPage() {
  return (
    <article className="legal">
      <p className="eyebrow">Ayuda</p>
      <h1 className="h2">Cambios y devoluciones</h1>

      <section>
        <h2>Arrepentimiento: 10 días</h2>
        <p>
          Si compraste por la web, tenés <strong>10 días corridos</strong> desde que recibiste el pedido para arrepentirte, sin dar
          explicaciones (Ley 17.250, art. 16). Avisanos desde el <Link href="/arrepentimiento">botón de arrepentimiento</Link> o por
          WhatsApp.
        </p>
        <ul>
          <li>La prenda tiene que volver sin usar, con su etiqueta y como la recibiste.</li>
          <li>Te devolvemos lo que pagaste apenas la recibimos. Si pagaste con tarjeta en cuotas, pedimos la anulación a la tarjeta.</li>
          <li>El envío de vuelta lo pagás vos. Si preferís, la podés traer en mano: lo coordinamos por WhatsApp.</li>
        </ul>
      </section>

      <section>
        <h2>Cambio de talle o de color</h2>
        <p>
          Si el talle no te quedó bien, lo cambiamos sin costo dentro de los <strong>30 días</strong>, mientras haya stock. Escribinos y
          coordinamos el cambio. El envío del cambio corre por tu cuenta, salvo que el error haya sido nuestro.
        </p>
      </section>

      <section>
        <h2>Si llegó con una falla</h2>
        <p>
          Mandanos una foto por WhatsApp dentro de los 30 días. Te la cambiamos por una igual o te devolvemos el dinero, y el envío lo
          pagamos nosotros.
        </p>
      </section>

      <section>
        <h2>Contacto</h2>
        <p>
          <a href={whatsappUrl('Hola! Quería hacer un cambio.')} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>{' '}
          ·{' '}
          <a href={SITE.instagram} target="_blank" rel="noopener noreferrer">
            Instagram {SITE.instagramHandle}
          </a>{' '}
          · <Pending value={BUSINESS.email} />
        </p>
        <p>
          <Pending value={BUSINESS.legalName} /> · RUT <Pending value={BUSINESS.rut} /> · <Pending value={BUSINESS.address} />
        </p>
      </section>
    </article>
  );
}
