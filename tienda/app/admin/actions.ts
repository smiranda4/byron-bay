'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { logIn, logOut, requireAdmin } from '@/lib/admin-auth';
import {
  addColor,
  cancelOrder,
  changeColorPhoto,
  createProduct,
  deleteColor,
  deleteProduct,
  listAdminProducts,
  markPaid,
  markShipped,
  updateProduct,
} from '@/lib/admin-data';
import type { ProductType } from '@/lib/catalog';
import { CODE_RE, createCoupon, deleteCoupon, normalizeCode, setCouponActive } from '@/lib/coupons';
import { formText as text } from '@/lib/form';
import { emailConfigured } from '@/lib/email';
import { sendOrderEmail } from '@/lib/order-emails';
import { deleteReview, setReviewApproved } from '@/lib/reviews';
import { notifyRestocked } from '@/lib/stock-alerts';
import { checkPhoto } from '@/lib/storage';
import { allow, TOO_MANY } from '@/lib/rate-limit';
import { markWithdrawalHandled } from '@/lib/withdrawals';

/** El catálogo cambió: la tienda se actualiza en la próxima visita a cada página. */
async function refreshCatalog(removedSlug?: string) {
  updateTag('catalogo');
  // Las páginas prerenderizadas (portada y fichas) guardan su propia copia.
  revalidatePath('/');
  // Solo las visibles: revalidar la ficha de un producto oculto la deja
  // guardada como "no existe" y tarda una visita más en aparecer.
  for (const p of await listAdminProducts()) if (p.active) revalidatePath(`/productos/${p.slug}`);
  if (removedSlug) revalidatePath(`/productos/${removedSlug}`);
}

export type FormState = { error?: string; ok?: string };

function parsePrice(formData: FormData): number | null {
  const price = Number(formData.get('price'));
  return Number.isInteger(price) && price > 0 && price <= 1_000_000 ? price : null;
}

function photo(formData: FormData): File | null {
  const file = formData.get('photo');
  return file instanceof File && file.size > 0 ? file : null;
}

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const attempt = String(formData.get('password') ?? '');
  if (!(await allow('login'))) return { error: TOO_MANY };
  if (!(await logIn(attempt))) return { error: 'Contraseña incorrecta.' };
  redirect('/admin/resumen');
}

export async function logoutAction(): Promise<void> {
  await logOut();
  redirect('/admin/entrar');
}

const mailNote = () => (emailConfigured() ? ' Le avisamos al cliente por mail.' : '');

export async function orderAction(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const action = formData.get('action');
  if (action === 'pagado') {
    if ((await markPaid(id)) === 'sin_stock')
      return { error: 'No alcanza el stock de alguna prenda del pedido. Revisá el stock en Productos o cancelá el pedido.' };
    await refreshCatalog();
    sendOrderEmail(id, 'pagado');
    return { ok: `Marcado como pagado. Se descontó el stock.${mailNote()}` };
  }
  if (action === 'enviado') {
    await markShipped(id, text(formData, 'tracking_code', 60) || null);
    sendOrderEmail(id, 'enviado');
    return { ok: `Marcado como enviado.${mailNote()}` };
  }
  if (action === 'cancelado') {
    await cancelOrder(id);
    sendOrderEmail(id, 'cancelado');
    return { ok: `Pedido cancelado.${mailNote()}` };
  }
  return { error: 'Acción desconocida.' };
}

export async function productAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const product = (await listAdminProducts()).find((p) => p.slug === slug);
  if (!product) return { error: 'Ese producto ya no existe.' };

  const price = parsePrice(formData);
  if (price === null) return { error: 'El precio tiene que ser un número entero mayor que 0.' };

  const stock: { id: string; stock: number }[] = [];
  for (const color of product.colors) {
    for (const v of color.variants) {
      const value = Number(formData.get(`stock:${v.id}`));
      if (!Number.isInteger(value) || value < 0 || value > 10_000)
        return { error: `Revisá el stock de ${color.name} talle ${v.size}: tiene que ser 0 o más.` };
      if (value !== v.stock) stock.push({ id: v.id, stock: value });
    }
  }

  const name = text(formData, 'name', 80);
  const shortName = text(formData, 'short_name', 40);
  if (name.length < 2 || shortName.length < 2) return { error: 'Escribí el nombre y el nombre corto.' };
  const badge = text(formData, 'badge', 40) || null;
  await updateProduct(
    slug,
    { name, short_name: shortName, description: text(formData, 'description', 1000), price, badge, active: formData.get('active') === 'on' },
    stock,
  );
  await refreshCatalog();
  const restocked = product.colors.flatMap((c) => c.variants).filter((v) => v.stock === 0 && stock.some((n) => n.id === v.id && n.stock > 0));
  const { sent, pending } = await notifyRestocked(restocked.map((v) => v.id));
  const people = (n: number) => (n === 1 ? '1 persona' : `${n} personas`);
  return {
    ok:
      'Guardado. La tienda lo muestra en unos segundos.' +
      (sent ? ` Avisamos por mail a ${people(sent)} que esperaba${sent === 1 ? '' : 'n'} ese talle.` : '') +
      (pending ? ` Hay ${people(pending)} esperando ese talle, pero los mails todavía no están configurados (ver README).` : ''),
  };
}

export async function createProductAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const name = text(formData, 'name', 80);
  const shortName = text(formData, 'short_name', 40) || name;
  const type = formData.get('type');
  const price = parsePrice(formData);
  if (name.length < 2) return { error: 'Escribí el nombre del producto.' };
  if (type !== 'buzo' && type !== 'canguro') return { error: 'Elegí el tipo de prenda.' };
  if (price === null) return { error: 'El precio tiene que ser un número entero mayor que 0.' };
  await createProduct({ name, shortName, type: type as ProductType, price, description: text(formData, 'description', 1000) });
  await refreshCatalog();
  return { ok: `Creado "${name}". Agregale colores con foto y marcalo visible para que aparezca en la tienda.` };
}

export async function addColorAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const name = text(formData, 'name', 40);
  const hex = text(formData, 'hex', 7);
  const file = photo(formData);
  if (name.length < 2) return { error: 'Escribí el nombre del color.' };
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return { error: 'Elegí el tono del color.' };
  if (!file) return { error: 'Elegí una foto del producto en ese color.' };
  const problem = checkPhoto(file);
  if (problem) return { error: problem };
  if ((await addColor(slug, { name, hex, photo: file })) === 'repetido') return { error: `Ya hay un color "${name}".` };
  await refreshCatalog();
  return { ok: `Agregado ${name}, con stock 0. Cargá el stock arriba y guardá.` };
}

export async function colorPhotoAction(slug: string, color: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const file = photo(formData);
  if (!file) return { error: 'Elegí una foto.' };
  const problem = checkPhoto(file);
  if (problem) return { error: problem };
  await changeColorPhoto(slug, color, file);
  await refreshCatalog();
  return { ok: 'Foto cambiada.' };
}

export async function deleteColorAction(slug: string, color: string): Promise<FormState> {
  await requireAdmin();
  if ((await deleteColor(slug, color)) === 'con_pedidos')
    return { error: 'Este color ya tiene pedidos, así que no se puede borrar. Poné su stock en 0 para que figure agotado.' };
  await refreshCatalog();
  return { ok: 'Color quitado.' };
}

export async function deleteProductAction(slug: string): Promise<FormState> {
  await requireAdmin();
  if ((await deleteProduct(slug)) === 'con_pedidos')
    return { error: 'Este producto ya tiene pedidos, así que no se puede borrar. Desmarcá "Visible en la tienda" para ocultarlo.' };
  await refreshCatalog(slug);
  return { ok: 'Producto quitado.' };
}

export async function withdrawalHandledAction(id: string): Promise<FormState> {
  await requireAdmin();
  await markWithdrawalHandled(id);
  revalidatePath('/admin/arrepentimientos');
  return { ok: 'Listo.' };
}

export async function createCouponAction(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const code = normalizeCode(text(formData, 'code', 40));
  if (!CODE_RE.test(code)) return { error: 'El código va de 3 a 30 letras o números, sin espacios.' };
  const kind = formData.get('kind');
  if (kind !== 'porcentaje' && kind !== 'monto') return { error: 'Elegí el tipo de descuento.' };
  const value = Number(formData.get('value'));
  if (!Number.isInteger(value) || value <= 0 || (kind === 'porcentaje' && value > 100) || value > 1_000_000)
    return { error: kind === 'porcentaje' ? 'El porcentaje va de 1 a 100.' : 'El monto tiene que ser un número entero mayor que 0.' };
  const min = Number(formData.get('min_subtotal') || 0);
  if (!Number.isInteger(min) || min < 0) return { error: 'La compra mínima tiene que ser 0 o más.' };
  const maxRaw = text(formData, 'max_uses', 10);
  const maxUses = maxRaw ? Number(maxRaw) : null;
  if (maxUses !== null && !(Number.isInteger(maxUses) && maxUses > 0)) return { error: 'Los usos tienen que ser un número mayor que 0, o dejalo vacío.' };
  const expires = text(formData, 'expires_on', 10) || null;
  if (expires && !/^\d{4}-\d{2}-\d{2}$/.test(expires)) return { error: 'Revisá la fecha de vencimiento.' };

  const result = await createCoupon({
    code,
    kind,
    value,
    min_subtotal: min,
    max_uses: maxUses,
    first_purchase: formData.get('first_purchase') === 'on',
    expires_on: expires,
  });
  if (result === 'repetido') return { error: `Ya existe el cupón ${code}.` };
  revalidatePath('/admin/cupones');
  return { ok: `Creado ${code}. Ya se puede usar en la tienda.` };
}

export async function couponActiveAction(code: string, active: boolean): Promise<FormState> {
  await requireAdmin();
  await setCouponActive(code, active);
  revalidatePath('/admin/cupones');
  return { ok: active ? 'Activado.' : 'Pausado.' };
}

export async function deleteCouponAction(code: string): Promise<FormState> {
  await requireAdmin();
  await deleteCoupon(code);
  revalidatePath('/admin/cupones');
  return { ok: 'Cupón borrado.' };
}

export async function reviewApprovedAction(id: number, approved: boolean): Promise<FormState> {
  await requireAdmin();
  await setReviewApproved(id, approved);
  updateTag('resenas');
  revalidatePath('/admin/resenas');
  return { ok: approved ? 'Publicada.' : 'Oculta.' };
}

export async function deleteReviewAction(id: number): Promise<FormState> {
  await requireAdmin();
  await deleteReview(id);
  updateTag('resenas');
  revalidatePath('/admin/resenas');
  return { ok: 'Borrada.' };
}
