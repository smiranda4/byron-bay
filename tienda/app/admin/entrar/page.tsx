import type { Metadata } from 'next';
import LoginForm from '@/components/admin/LoginForm';
import { adminConfigured } from '@/lib/admin-auth';

export const metadata: Metadata = { title: 'Entrar' };

export default function LoginPage() {
  return (
    <section className="admin__login">
      <p className="eyebrow">Panel de admin</p>
      <h1 className="h2">Entrar</h1>
      {adminConfigured() ? (
        <LoginForm />
      ) : (
        <p className="checkout__message">
          Falta configurar la contraseña: agregá <code>ADMIN_PASSWORD=</code> (8 caracteres o más) en <code>.env.local</code> y
          reiniciá la tienda.
        </p>
      )}
    </section>
  );
}
