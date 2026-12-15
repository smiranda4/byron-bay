import 'server-only';
import { supabaseAdmin } from './supabase';

// Pedidos de arrepentimiento que llegan desde /arrepentimiento.

export type Withdrawal = {
  id: string;
  created_at: string;
  customer_name: string;
  email: string;
  phone: string | null;
  order_number: number | null;
  order_id: string | null;
  reason: string | null;
  handled_at: string | null;
};

export async function createWithdrawal(input: {
  name: string;
  email: string;
  phone: string;
  orderNumber: number | null;
  reason: string;
}): Promise<{ id: string; created_at: string }> {
  const db = supabaseAdmin();
  // Si el número de pedido y el email coinciden, se vincula con el pedido.
  let orderId: string | null = null;
  if (input.orderNumber) {
    const { data } = await db
      .from('orders')
      .select('id')
      .eq('number', input.orderNumber)
      .ilike('customer_email', input.email)
      .maybeSingle();
    orderId = (data?.id as string | undefined) ?? null;
  }
  const { data, error } = await db
    .from('withdrawal_requests')
    .insert({
      customer_name: input.name,
      email: input.email,
      phone: input.phone || null,
      order_number: input.orderNumber,
      order_id: orderId,
      reason: input.reason || null,
    })
    .select('id, created_at')
    .single();
  if (error) throw new Error(`No se pudo guardar el arrepentimiento: ${error.message}`);
  return data as { id: string; created_at: string };
}

export async function listWithdrawals(): Promise<Withdrawal[]> {
  const { data, error } = await supabaseAdmin()
    .from('withdrawal_requests')
    .select('id, created_at, customer_name, email, phone, order_number, order_id, reason, handled_at')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw new Error(`No se pudieron leer los arrepentimientos: ${error.message}`);
  return data as Withdrawal[];
}

export async function markWithdrawalHandled(id: string): Promise<void> {
  const { error } = await supabaseAdmin().from('withdrawal_requests').update({ handled_at: new Date().toISOString() }).eq('id', id);
  if (error) throw new Error(`No se pudo marcar como atendido: ${error.message}`);
}
