'use server';

import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { logIn, logOut, requireAdmin } from '@/lib/admin-auth';
import { cancelOrder, listAdminProducts, markPaid, markShipped, updateProduct } from '@/lib/admin-data';

/** El catálogo cambió: la tienda se actualiza en la próxima visita a cada página. */
async function refreshCatalog() {
  updateTag('catalogo');
  // Las páginas prerenderizadas (portada y fichas) guardan su propia copia.
  revalidatePath('/');
  for (const p of await listAdminProducts()) revalidatePath(`/productos/${p.slug}`);
}

export type FormState = { error?: string; ok?: string };

export async function loginAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const attempt = String(formData.get('password') ?? '');
  if (!(await logIn(attempt))) return { error: 'Contraseña incorrecta.' };
  redirect('/admin/pedidos');
}

export async function logoutAction(): Promise<void> {
  await logOut();
  redirect('/admin/entrar');
}

export async function orderAction(id: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const action = formData.get('action');
  if (action === 'pagado') {
    if ((await markPaid(id)) === 'sin_stock')
      return { error: 'No alcanza el stock de alguna prenda del pedido. Revisá el stock en Productos o cancelá el pedido.' };
    await refreshCatalog();
    return { ok: 'Marcado como pagado. Se descontó el stock.' };
  }
  if (action === 'enviado') {
    await markShipped(id);
    return { ok: 'Marcado como enviado.' };
  }
  if (action === 'cancelado') {
    await cancelOrder(id);
    return { ok: 'Pedido cancelado.' };
  }
  return { error: 'Acción desconocida.' };
}

export async function productAction(slug: string, _prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const product = (await listAdminProducts()).find((p) => p.slug === slug);
  if (!product) return { error: 'Ese producto ya no existe.' };

  const price = Number(formData.get('price'));
  if (!Number.isInteger(price) || price <= 0 || price > 1_000_000) return { error: 'El precio tiene que ser un número entero mayor que 0.' };

  const stock: { id: string; stock: number }[] = [];
  for (const color of product.colors) {
    for (const v of color.variants) {
      const value = Number(formData.get(`stock:${v.id}`));
      if (!Number.isInteger(value) || value < 0 || value > 10_000)
        return { error: `Revisá el stock de ${color.name} talle ${v.size}: tiene que ser 0 o más.` };
      if (value !== v.stock) stock.push({ id: v.id, stock: value });
    }
  }

  const badge = String(formData.get('badge') ?? '').trim().slice(0, 40) || null;
  await updateProduct(slug, { price, badge, active: formData.get('active') === 'on' }, stock);
  await refreshCatalog();
  return { ok: 'Guardado. La tienda lo muestra en unos segundos.' };
}
