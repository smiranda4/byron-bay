import 'server-only';
import { EMAIL_RE } from './form';
import { checkCoupon } from './coupons';
import { DEPARTAMENTOS, SHIPPING_METHODS, shippingCost, type ShippingMethod } from './shipping';
import { getSettings } from './settings';
import { supabaseAdmin } from './supabase';

// Pedidos: se crean en el servidor con los precios y el stock de la base de
// datos, nunca con los que manda el navegador.

type CheckoutLine = { id: string; qty: number };

export type CheckoutInput = {
  name: string;
  email: string;
  phone: string;
  shippingMethod: ShippingMethod;
  departamento?: string;
  address?: string;
  city?: string;
  notes?: string;
  /** Código de cupón, opcional. */
  coupon?: string;
  lines: CheckoutLine[];
};

export type FieldErrors = Partial<Record<'name' | 'email' | 'phone' | 'shippingMethod' | 'departamento' | 'address' | 'city', string>>;

export type Order = {
  id: string;
  number: number;
  status: 'pendiente' | 'pagado' | 'enviado' | 'cancelado';
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_method: ShippingMethod;
  shipping_address: { departamento: string; address: string; city: string } | null;
  subtotal: number;
  shipping_cost: number;
  coupon_code: string | null;
  discount: number;
  total: number;
  created_at: string;
  paid_at: string | null;
  shipped_at: string | null;
  tracking_code: string | null;
  order_items: { variant_id: string; product_name: string; color_name: string; size: string; unit_price: number; qty: number }[];
};

/** Problema con el carrito: precio o stock cambiaron, o algo ya no existe. */
export class CartProblem extends Error {}

const MAX_LINES = 30;
const MAX_QTY = 20;

export function validateCheckout(input: CheckoutInput): FieldErrors {
  const errors: FieldErrors = {};
  if (input.name.length < 3) errors.name = 'Escribí tu nombre y apellido.';
  if (!EMAIL_RE.test(input.email)) errors.email = 'Revisá el email.';
  if (input.phone.replace(/\D/g, '').length < 8) errors.phone = 'Escribí un celular o teléfono.';
  if (!SHIPPING_METHODS.includes(input.shippingMethod)) errors.shippingMethod = 'Elegí cómo lo recibís.';
  if (input.shippingMethod === 'montevideo' || input.shippingMethod === 'interior') {
    if (!input.address || input.address.length < 5) errors.address = 'Escribí calle, número y apartamento.';
    if (input.shippingMethod === 'interior') {
      if (!input.departamento || !(DEPARTAMENTOS as readonly string[]).includes(input.departamento))
        errors.departamento = 'Elegí el departamento.';
      if (!input.city || input.city.length < 2) errors.city = 'Escribí la ciudad o localidad.';
    }
  }
  return errors;
}

/** Crea el pedido pendiente de pago y devuelve su id. */
export async function createOrder(input: CheckoutInput): Promise<{ id: string; number: number }> {
  const qtyById = new Map<string, number>();
  for (const line of input.lines.slice(0, MAX_LINES)) {
    const qty = Math.floor(line.qty);
    if (typeof line.id !== 'string' || !(qty > 0)) continue;
    qtyById.set(line.id, Math.min((qtyById.get(line.id) ?? 0) + qty, MAX_QTY));
  }
  if (qtyById.size === 0) throw new CartProblem('Tu carrito está vacío.');

  const db = supabaseAdmin();
  const { data: variants, error } = await db
    .from('variants')
    .select('id, size, stock, product_colors (name, products (name, price, active, type))')
    .in('id', [...qtyById.keys()]);
  if (error) throw new Error(`No se pudo leer el stock: ${error.message}`);

  type Row = {
    id: string;
    size: string;
    stock: number;
    product_colors: { name: string; products: { name: string; price: number; active: boolean; type: string } | null } | null;
  };
  const byId = new Map((variants as unknown as Row[]).map((v) => [v.id, v]));
  // Talles que hoy se venden en cada categoría (uno quitado en el admin ya no se puede pedir).
  const { data: categories } = await db.from('categories').select('slug, sizes');
  const sizesByType = new Map((categories ?? []).map((c) => [c.slug as string, c.sizes as string[]]));
  const sizeOnSale = (type: string, size: string) => sizesByType.get(type)?.includes(size) ?? true;

  const items = [...qtyById].map(([id, qty]) => {
    const v = byId.get(id);
    const product = v?.product_colors?.products;
    if (!v || !product?.active || !v.product_colors || !sizeOnSale(product.type, v.size))
      throw new CartProblem('Uno de los productos ya no está disponible. Sacalo del carrito para seguir.');
    if (v.stock < qty) {
      throw new CartProblem(
        v.stock === 0
          ? `${product.name} ${v.product_colors.name} talle ${v.size} se agotó. Sacalo del carrito para seguir.`
          : `De ${product.name} ${v.product_colors.name} talle ${v.size} quedan ${v.stock}. Bajá la cantidad para seguir.`,
      );
    }
    return {
      variant_id: id,
      product_name: product.name,
      color_name: v.product_colors.name,
      size: v.size,
      unit_price: product.price,
      qty,
    };
  });

  const subtotal = items.reduce((sum, i) => sum + i.unit_price * i.qty, 0);

  let discount = 0;
  let couponCode: string | null = null;
  if (input.coupon) {
    const coupon = await checkCoupon(input.coupon, subtotal, input.email);
    if (!coupon.ok) throw new CartProblem(`${coupon.message} Sacalo para seguir.`);
    discount = coupon.discount;
    couponCode = coupon.code;
  }
  const { freeShippingFrom } = await getSettings();
  const shipping = shippingCost(input.shippingMethod, subtotal - discount, freeShippingFrom);
  const address =
    input.shippingMethod === 'retiro'
      ? null
      : {
          departamento: input.shippingMethod === 'montevideo' ? 'Montevideo' : input.departamento!,
          city: input.shippingMethod === 'montevideo' ? 'Montevideo' : input.city!,
          address: input.address!,
        };

  const { data: order, error: orderError } = await db
    .from('orders')
    .insert({
      customer_name: input.name,
      customer_email: input.email,
      customer_phone: input.phone,
      shipping_method: input.shippingMethod,
      shipping_address: address,
      notes: input.notes || null,
      subtotal,
      shipping_cost: shipping,
      coupon_code: couponCode,
      discount,
      total: subtotal - discount + shipping,
    })
    .select('id, number')
    .single();
  if (orderError) throw new Error(`No se pudo crear el pedido: ${orderError.message}`);

  const { error: itemsError } = await db.from('order_items').insert(items.map((i) => ({ ...i, order_id: order.id })));
  if (itemsError) {
    await db.from('orders').delete().eq('id', order.id);
    throw new Error(`No se pudo guardar el pedido: ${itemsError.message}`);
  }
  return order as { id: string; number: number };
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select(
      'id, number, status, customer_name, customer_email, customer_phone, shipping_method, shipping_address, subtotal, shipping_cost, coupon_code, discount, total, created_at, paid_at, shipped_at, tracking_code, order_items (variant_id, product_name, color_name, size, unit_price, qty)',
    )
    .eq('id', id)
    .maybeSingle();
  if (error) throw new Error(`No se pudo leer el pedido: ${error.message}`);
  return data as Order | null;
}

/** Para "Seguir mi pedido": el número y el email tienen que coincidir. */
export async function findOrderId(number: number, email: string): Promise<string | null> {
  const { data, error } = await supabaseAdmin()
    .from('orders')
    .select('id')
    .eq('number', number)
    .ilike('customer_email', email.replace(/[%_\\]/g, '\\$&'))
    .maybeSingle();
  if (error) throw new Error(`No se pudo buscar el pedido: ${error.message}`);
  return (data?.id as string | undefined) ?? null;
}
