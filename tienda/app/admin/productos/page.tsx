import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import NewProductForm from '@/components/admin/NewProductForm';
import ProductEditor from '@/components/admin/ProductEditor';
import { requireAdmin } from '@/lib/admin-auth';
import { listAdminProducts } from '@/lib/admin-data';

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
  const products = await listAdminProducts();
  return (
    <div className="admin__products">
      <NewProductForm />
      {products.map((p) => (
        <ProductEditor key={p.slug} product={p} />
      ))}
      <Link href="/productos" className="link-button">
        Ver la tienda
      </Link>
    </div>
  );
}
