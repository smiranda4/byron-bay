import type { Metadata } from 'next';
import { Suspense } from 'react';
import AdminNav from '@/components/admin/AdminNav';
import CategoryEditor from '@/components/admin/CategoryEditor';
import NewCategoryForm from '@/components/admin/NewCategoryForm';
import { requireAdmin } from '@/lib/admin-auth';
import { listCategories } from '@/lib/admin-data';

export const metadata: Metadata = { title: 'Categorías' };

export default function AdminCategoriesPage() {
  return (
    <section className="admin__page">
      <AdminNav current="categorias" />
      <Suspense fallback={<p>Cargando categorías…</p>}>
        <Categories />
      </Suspense>
    </section>
  );
}

async function Categories() {
  await requireAdmin();
  const categories = await listCategories();
  return (
    <div className="admin__products">
      <p className="cart-summary__note">
        Cada categoría aparece en el menú Pilchas, en los filtros y en la guía de talles cuando tiene al menos un producto
        visible.
      </p>
      <NewCategoryForm />
      {categories.map((c) => (
        <CategoryEditor key={c.slug} category={c} />
      ))}
    </div>
  );
}
