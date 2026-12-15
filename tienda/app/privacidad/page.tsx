import type { Metadata } from 'next';
import CookieChoice from '@/components/CookieChoice';
import Pending from '@/components/Pending';
import { BUSINESS, MERCADO_PAGO } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Privacidad',
  description: 'Qué datos guardamos cuando comprás en Byron Bay y para qué los usamos.',
};

export default function PrivacyPage() {
  return (
    <article className="legal">
      <p className="eyebrow">Ayuda</p>
      <h1 className="h2">Privacidad</h1>

      <section>
        <h2>Qué datos guardamos</h2>
        <p>
          Cuando hacés un pedido guardamos tu nombre, email, celular y, si elegís envío, la dirección. No guardamos datos de tarjetas
          {MERCADO_PAGO ? ': los pagos los procesa Mercado Pago.' : '.'}
        </p>
        <p>
          El carrito queda guardado solo en tu navegador, para que no se pierda si recargás la página.
        </p>
        <p>
          Si lo aceptás en el aviso de cookies, usamos Google Analytics y el píxel de Meta (Facebook e Instagram) para saber cuántas
          personas visitan la tienda, qué productos miran y de qué anuncio vienen. Esos servicios guardan cookies en tu navegador y
          reciben datos de tu visita, pero no tu nombre, email ni dirección. Si no aceptás, no se cargan.
        </p>
        <CookieChoice />
      </section>

      <section>
        <h2>Para qué los usamos</h2>
        <ul>
          <li>Preparar y enviar tu pedido, y avisarte cómo va.</li>
          <li>Responder consultas, cambios y devoluciones.</li>
          <li>Cumplir con obligaciones legales, como la facturación.</li>
          <li>Si te anotás a la newsletter, mandarte novedades y descuentos. Cada mail trae un link para darte de baja.</li>
        </ul>
        <p>No vendemos ni compartimos tus datos con nadie, salvo la agencia de envíos que lleva tu pedido.</p>
      </section>

      <section>
        <h2>Dónde se guardan</h2>
        <p>
          Los pedidos se guardan en Supabase, un servicio de base de datos con servidores en San Pablo, Brasil. Los conservamos mientras
          lo exijan las normas de facturación y después los borramos.
        </p>
      </section>

      <section>
        <h2>Tus derechos</h2>
        <p>
          Según la Ley 18.331 de protección de datos personales, podés pedirnos ver, corregir o borrar tus datos. Escribinos a{' '}
          <Pending value={BUSINESS.email} /> y te respondemos dentro de los 5 días hábiles. Si no quedás conforme, podés recurrir a la
          Unidad Reguladora y de Control de Datos Personales (URCDP).
        </p>
      </section>

      <section>
        <h2>Responsable</h2>
        <p>
          <Pending value={BUSINESS.legalName} /> · RUT <Pending value={BUSINESS.rut} /> · <Pending value={BUSINESS.address} />
        </p>
      </section>
    </article>
  );
}
