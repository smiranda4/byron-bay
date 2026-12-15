import type { NextConfig } from "next";

// Cabeceras de seguridad para todas las páginas.
const securityHeaders = [
  // Ninguna otra web puede mostrar la tienda ni el admin dentro de la suya.
  { key: 'Content-Security-Policy', value: "frame-ancestors 'none'" },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Al salir a otra web (WhatsApp, Instagram) no se manda la dirección de la
  // página, que en "Tu pedido" lleva el código del pedido.
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Fotos que se suben desde el panel de admin (Supabase Storage).
    remotePatterns: [{ protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' }],
  },
  experimental: {
    // El admin achica las fotos antes de subirlas; esto es por si el
    // navegador no puede y manda el archivo original.
    serverActions: { bodySizeLimit: '9mb' },
  },
};

export default nextConfig;
