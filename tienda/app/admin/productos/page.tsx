import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import NewProductForm from '@/components/admin/NewProductForm';
import ProductEditor from '@/components/admin/ProductEditor';
import { requireAdmin } from '@/lib/admin-auth';
import { listAdminProducts, listCategories } from '@/lib/admin-data';

export const metadata: Metadata = { title: 'Productos' };

export default function AdminProductsPage() {
  return (
    <section className="admin__page">
      <AdminNav current="productos" />
      <Suspense fallback={<p>Cargando productos…</p>}>
        <Products />
      </Suspense>
    </section>
  );
}

async function Products() {
  await requireAdmin();
  const [products, all] = await Promise.all([listAdminProducts(), listCategories()]);
  const categories = all.map((c) => ({ slug: c.slug, plural: c.plural }));
  return (
    <div className="admin__products">
      <NewProductForm categories={categories} />
      <p className="cart-summary__note">
        ¿Una prenda nueva, como remeras o gorros? Creá primero su categoría en <Link href="/admin/categorias">Categorías</Link>.
      </p>
      {products.map((p) => (
        <ProductEditor key={p.slug} product={p} categories={categories} />
      ))}
      <Link href="/productos" className="link-button">
        Ver la tienda
      </Link>
    </div>
  );
}
