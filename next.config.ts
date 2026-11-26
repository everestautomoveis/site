import type { NextConfig } from 'next';

const extraImageHosts = (process.env.IMAGE_REMOTE_HOSTS ?? '')
  .split(',')
  .map((h) => h.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ['@electric-sql/pglite'],
  images: {
    // As fotos já chegam do Revenda Mais em tamanhos prontos (640 px e 1440 px) e as
    // imagens locais já estão em WebP. Servir direto evita o otimizador da Vercel,
    // cuja cota esgotada respondia HTTP 402 e quebrava a galeria.
    // Para religar a otimização (plano pago), defina IMAGE_OPTIMIZATION=true.
    unoptimized: process.env.IMAGE_OPTIMIZATION !== 'true',
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      // Fotos do estoque publicadas pelo Revenda Mais
      { protocol: 'https', hostname: 's3.carro57.com.br' },
      { protocol: 'https', hostname: '*.carro57.com.br' },
      ...extraImageHosts.map((hostname) => ({ protocol: 'https' as const, hostname })),
    ],
  },
  async redirects() {
    return [{ source: '/privacidade', destination: '/politica-de-privacidade', permanent: true }];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        ],
      },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
};

export default nextConfig;
