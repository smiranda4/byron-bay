import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import AdminNav from '@/components/admin/AdminNav';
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
      {products.map((p) => (
        <ProductEditor key={p.slug} product={p} />
      ))}
      <p className="cart-summary__note">
        Para sumar un producto o un color nuevo, por ahora escribime y lo agrego. Las fotos están en <code>public/img</code>.{' '}
        <Link href="/productos" className="link-button">
          Ver la tienda
        </Link>
      </p>
    </div>
  );
}
