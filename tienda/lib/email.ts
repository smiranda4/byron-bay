import 'server-only';
import { SITE, siteUrl } from './site';

// Mails a clientes con Resend (resend.com). Hace falta RESEND_API_KEY y
// EMAIL_FROM en .env.local. Sin clave, el mail no sale: se muestra en la
// consola del servidor, así la tienda funciona igual mientras tanto.

export type Email = { to: string; subject: string; html: string; text: string; replyTo?: string };

export const emailConfigured = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

/** Manda el mail. Nunca tira error: un mail que falla no frena una venta. */
export async function sendEmail(email: Email): Promise<boolean> {
  if (!emailConfigured()) {
    console.info(`[mail sin enviar: falta RESEND_API_KEY] Para ${email.to}: ${email.subject}\n${email.text}`);
    return false;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [email.to],
        subject: email.subject,
        html: email.html,
        text: email.text,
        reply_to: email.replyTo ?? process.env.EMAIL_REPLY_TO ?? undefined,
      }),
    });
    if (!res.ok) {
      console.error(`No se pudo mandar el mail a ${email.to}: ${res.status} ${await res.text()}`);
      return false;
    }
    return true;
  } catch (error) {
    console.error(`No se pudo mandar el mail a ${email.to}:`, error);
    return false;
  }
}

function escape(text: string): string {
  return text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

/**
 * Arma un mail simple con la marca: título, párrafos, una tabla opcional y
 * un botón. Todo el texto se escapa; devuelve la versión HTML y la de texto.
 */
export function layout(input: {
  title: string;
  paragraphs: string[];
  rows?: [string, string][];
  button?: { label: string; url: string };
}): { html: string; text: string } {
  const p = input.paragraphs.map((t) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.55">${escape(t)}</p>`).join('');
  const rows = input.rows?.length
    ? `<table style="width:100%;border-collapse:collapse;margin:8px 0 18px;font-size:14px">${input.rows
        .map(
          ([a, b], i) =>
            `<tr><td style="padding:8px 0;border-top:1px solid #DDD3C0;${i === input.rows!.length - 1 ? 'font-weight:bold' : ''}">${escape(a)}</td><td style="padding:8px 0;border-top:1px solid #DDD3C0;text-align:right;white-space:nowrap;${i === input.rows!.length - 1 ? 'font-weight:bold' : ''}">${escape(b)}</td></tr>`,
        )
        .join('')}</table>`
    : '';
  const button = input.button
    ? `<p style="margin:22px 0"><a href="${escape(input.button.url)}" style="display:inline-block;background:#161412;color:#F3EEE6;text-decoration:none;padding:13px 22px;font-size:14px;font-weight:bold">${escape(input.button.label)}</a></p>`
    : '';
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#F3EEE6;color:#161412;font-family:Helvetica,Arial,sans-serif">
<div style="max-width:520px;margin:0 auto;padding:32px 24px">
<p style="margin:0 0 28px;font-family:Georgia,serif;font-style:italic;font-size:26px">${escape(SITE.name)}</p>
<h1 style="margin:0 0 18px;font-size:22px;text-transform:uppercase;letter-spacing:.02em">${escape(input.title)}</h1>
${p}${rows}${button}
<p style="margin:32px 0 0;font-size:12px;color:#6B645B">${escape(SITE.name)} · <a href="${escape(siteUrl())}" style="color:#6B645B">${escape(siteUrl().replace(/^https?:\/\//, ''))}</a> · ${escape(SITE.instagramHandle)}</p>
</div></body></html>`;
  const text = [
    input.title,
    '',
    ...input.paragraphs,
    ...(input.rows?.length ? ['', ...input.rows.map(([a, b]) => `${a}: ${b}`)] : []),
    ...(input.button ? ['', `${input.button.label}: ${input.button.url}`] : []),
    '',
    `${SITE.name} · ${siteUrl()}`,
  ].join('\n');
  return { html, text };
}
