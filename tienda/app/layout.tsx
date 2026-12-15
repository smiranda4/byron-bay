import type { Metadata, Viewport } from 'next';
import { Anton, Archivo, DM_Mono, Mr_Dafoe } from 'next/font/google';
import Header from '@/components/Header';
import { Suspense } from 'react';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import WhatsAppButton from '@/components/WhatsAppButton';
import './globals.css';

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-anton' });
const archivo = Archivo({ weight: ['400', '500', '600'], subsets: ['latin'], variable: '--font-archivo' });
const dmMono = DM_Mono({ weight: ['400', '500'], subsets: ['latin'], variable: '--font-dm-mono' });
const mrDafoe = Mr_Dafoe({ weight: '400', subsets: ['latin'], variable: '--font-mr-dafoe' });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: {
    default: 'Byron Bay · Ropa oversize',
    template: '%s · Byron Bay',
  },
  description:
    'Buzos y canguros oversize unisex con el logo bordado. Hechos por dos hermanos en Uruguay. Envíos a todo el país y hasta 12 cuotas.',
};

export const viewport: Viewport = {
  themeColor: '#161412',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-UY" className={`${anton.variable} ${archivo.variable} ${dmMono.variable} ${mrDafoe.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <Footer />
        <CartDrawer />
        {/* Lee la URL: en rutas sin páginas pregeneradas (/pedido/[id]) va dentro de Suspense. */}
        <Suspense fallback={null}>
          <WhatsAppButton />
        </Suspense>
      </body>
    </html>
  );
}
