import 'server-only';
import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { formText } from './form';
import { supabaseAdmin, supabaseConfigured } from './supabase';

// Freno contra el spam: cuántas veces puede usar un formulario la misma
// conexión (IP) en un rato. Las cuentas se guardan en Supabase (migración
// 0008), así valen para todos los servidores de Vercel a la vez. Si esa
// tabla todavía no existe, se cuenta en la memoria del servidor, que frena
// menos pero algo frena.

type Rule = { max: number; minutes: number };

export const LIMITS = {
  login: { max: 8, minutes: 15 },
  pedido: { max: 6, minutes: 60 },
  cupon: { max: 20, minutes: 15 },
  newsletter: { max: 5, minutes: 60 },
  avisoStock: { max: 10, minutes: 60 },
  seguimiento: { max: 10, minutes: 15 },
  arrepentimiento: { max: 5, minutes: 60 },
  resena: { max: 10, minutes: 60 },
} satisfies Record<string, Rule>;

export type LimitName = keyof typeof LIMITS;

export const TOO_MANY = 'Hiciste muchos intentos seguidos. Esperá unos minutos y probá de nuevo.';

/** IP de quien manda el formulario, resumida: no se guarda la IP real. */
async function client(): Promise<string> {
  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'sin-ip';
  return createHash('sha256').update(`bb-limite:${ip}`).digest('base64url').slice(0, 22);
}

const memory = new Map<string, { hits: number; resetAt: number }>();

function hitInMemory(key: string, rule: Rule): boolean {
  const now = Date.now();
  if (memory.size > 5000) for (const [k, v] of memory) if (v.resetAt <= now) memory.delete(k);
  const entry = memory.get(key);
  if (!entry || entry.resetAt <= now) {
    memory.set(key, { hits: 1, resetAt: now + rule.minutes * 60_000 });
    return true;
  }
  entry.hits += 1;
  return entry.hits <= rule.max;
}

/** true si todavía puede; false si se pasó del límite. */
export async function allow(name: LimitName): Promise<boolean> {
  const rule = LIMITS[name];
  const key = `${name}:${await client()}`;
  if (supabaseConfigured && process.env.SUPABASE_SECRET_KEY) {
    const { data, error } = await supabaseAdmin().rpc('hit_rate_limit', {
      p_key: key,
      p_max: rule.max,
      p_window_seconds: rule.minutes * 60,
    });
    if (!error) return data === true;
    console.error(`Límite de intentos en memoria (falta la migración 0008?): ${error.message}`);
  }
  return hitInMemory(key, rule);
}

/**
 * Campo trampa: una persona no lo ve, pero los robots que completan todo lo
 * llenan. Va con <Honeypot /> dentro del formulario.
 */
export function isBot(formData: FormData): boolean {
  return formText(formData, 'bb_campo', 200) !== '';
}
