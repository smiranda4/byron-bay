import 'server-only';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Conexión a Supabase desde el servidor. Las claves van en .env.local
// (ver .env.example) y nunca llegan al navegador.

const url = process.env.SUPABASE_URL;
const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
const secretKey = process.env.SUPABASE_SECRET_KEY;

const options = { auth: { persistSession: false, autoRefreshToken: false } };

/** true si hay URL y clave pública: la tienda lee el catálogo de Supabase. */
export const supabaseConfigured = Boolean(url && publishableKey);

let publicClient: SupabaseClient | undefined;
let adminClient: SupabaseClient | undefined;

/** Solo lectura del catálogo, con la clave pública. */
export function supabasePublic(): SupabaseClient {
  if (!url || !publishableKey) throw new Error('Falta SUPABASE_URL o SUPABASE_PUBLISHABLE_KEY');
  publicClient ??= createClient(url, publishableKey, options);
  return publicClient;
}

/** Pedidos y stock, con la clave secreta. Solo en el servidor. */
export function supabaseAdmin(): SupabaseClient {
  if (!url || !secretKey) throw new Error('Falta SUPABASE_URL o SUPABASE_SECRET_KEY');
  adminClient ??= createClient(url, secretKey, options);
  return adminClient;
}
