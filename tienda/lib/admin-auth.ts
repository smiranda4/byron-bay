import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { io } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

// Entrada al panel con una sola contraseña (ADMIN_PASSWORD en .env.local).
// Al entrar se guarda una cookie firmada que dura 14 días. Cambiar la
// contraseña cierra todas las sesiones abiertas.

const COOKIE = 'bb_admin';
const MAX_AGE = 14 * 24 * 60 * 60;

function password(): string | undefined {
  const value = process.env.ADMIN_PASSWORD;
  return value && value.length >= 8 ? value : undefined;
}

function sign(payload: string, pass: string): string {
  const key = createHash('sha256').update(`bb-admin:${pass}`).digest();
  return createHmac('sha256', key).update(payload).digest('base64url');
}

function safeEqual(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

export const adminConfigured = () => Boolean(password());

export async function isAdmin(): Promise<boolean> {
  const pass = password();
  if (!pass) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  // La hora se lee en cada pedido, nunca al prerenderizar.
  await io();
  const [exp, sig] = value.split('.');
  if (!exp || !sig || !(Number(exp) * 1000 > Date.now())) return false;
  return safeEqual(sig, sign(exp, pass));
}

/** Para páginas y acciones del panel: sin sesión, manda a la entrada. */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) redirect('/admin/entrar');
}

export async function logIn(attempt: string): Promise<boolean> {
  const pass = password();
  if (!pass || !safeEqual(attempt, pass)) {
    // Frena un poco a quien prueba contraseñas.
    await new Promise((r) => setTimeout(r, 800));
    return false;
  }
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp, pass)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: MAX_AGE,
  });
  return true;
}

export async function logOut(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
