import type { Metadata, Viewport } from 'next';
import { Anton, Archivo, DM_Mono, Mr_Dafoe } from 'next/font/google';
import Analytics from '@/components/Analytics';
import SiteHeader from '@/components/SiteHeader';
import { Suspense } from 'react';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import WhatsAppButton from '@/components/WhatsAppButton';
import ShopSettingsProvider from '@/components/ShopSettingsProvider';
import { siteUrl } from '@/lib/site';
import './globals.css';

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--font-anton' });
const archivo = Archivo({ weight: ['400', '500', '600'], subsets: ['latin'], variable: '--font-archivo' });
const dmMono = DM_Mono({ weight: ['400', '500'], subsets: ['latin'], variable: '--font-dm-mono' });
const mrDafoe = Mr_Dafoe({ weight: '400', subsets: ['latin'], variable: '--font-mr-dafoe' });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: 'Byron Bay · Ropa oversize',
    template: '%s · Byron Bay',
  },
  description:
    'Buzos y canguros oversize unisex con el logo bordado. Hechos por dos hermanos en Uruguay. Envíos a todo el país.',
  // La vista previa al compartir el link por WhatsApp o Instagram. La imagen
  // general es app/opengraph-image.jpg; cada ficha usa la foto del producto.
  openGraph: { type: 'website', siteName: 'Byron Bay', locale: 'es_UY' },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#161412',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-UY" className={`${anton.variable} ${archivo.variable} ${dmMono.variable} ${mrDafoe.variable}`}>
      <body>
        <ShopSettingsProvider>
          <SiteHeader />
          <main>{children}</main>
          <Footer />
          <CartDrawer />
          {/* Lee la URL: en rutas sin páginas pregeneradas (/pedido/[id]) va dentro de Suspense. */}
          <Suspense fallback={null}>
            <WhatsAppButton />
          </Suspense>
          <Suspense fallback={null}>
            <Analytics />
          </Suspense>
        </ShopSettingsProvider>
      </body>
    </html>
  );
}
