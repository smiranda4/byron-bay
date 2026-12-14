import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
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
