import { execSync } from 'child_process';

let commitSha = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7);
if (!commitSha) {
  try {
    commitSha = execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim();
  } catch {
    commitSha = 'dev';
  }
}
const buildTime = new Date().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' });

/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  env: {
    NEXT_PUBLIC_GIT_COMMIT_SHA: commitSha,
    NEXT_PUBLIC_BUILD_TIME: buildTime,
  },
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'isrqhxhoabxkpunmbxti.supabase.co',
        pathname: '/**',
      },
    ],
  },

  // Redireciona TODO request sem 'www' para 'www' (SEO canonical)
  // Auditoria 2026-06-23: Google perdia PageRank na cadeia
  // 308 (cyberinformatica.tech -> www.cyberinformatica.tech).
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'cyberinformatica.tech',
          },
        ],
        destination: 'https://www.cyberinformatica.tech/:path*',
        permanent: true,
      },
      // CRM mudou de /admin/crm/* pra /admin/* (2026-08-06). Redirect
      // de compatibilidade pra bookmark/link salvo com o caminho antigo.
      {
        source: '/admin/crm/:path*',
        destination: '/admin/:path*',
        permanent: false,
      },
      {
        source: '/admin/crm',
        destination: '/admin',
        permanent: false,
      },
    ];
  },

  // Auditoria de seguranca 2026-06-23 adicionou:
  // - HSTS: forca HTTPS por 2 anos
  // - X-Content-Type-Options: previne MIME sniffing
  // - X-Frame-Options SAMEORIGIN: previne clickjacking
  // - Referrer-Policy: privacidade no referer
  // - Permissions-Policy: bloqueia camera/microfone nao autorizado
  // - CSP: limita origens de script/connect/img
  //
  // Cache-Control (2026-06-23): HTML estava com no-store (Vercel
  // default pra dev). Forca refetch em cada visita, doendo
  // PageSpeed. Agora HTML publico: s-maxage=300 + SWR=24h.
  // /admin/* fica no-store (sessoes sao criticas).
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(self), microphone=()' },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.googletagmanager.com https://connect.facebook.net https://*.supabase.co https://*.vercel-scripts.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' data: https://fonts.gstatic.com",
              "img-src 'self' data: blob: https:",
              "connect-src 'self' https://*.supabase.co https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://vitals.vercel-insights.com http://127.0.0.1:9100 http://localhost:9100",
              "frame-ancestors 'self'",
            ].join('; '),
          },
        ],
      },
      {
        // HTML publico (NÃO /admin, /api, /_next, /pcgamer): cache no edge (5min) + SWR (24h)
        // - Visita em <5min: serve do edge (instant)
        // - Visita em 5min-24h: serve do edge (stale) + atualiza em background
        source: '/((?!admin|api|_next|pcgamer).*)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=300, stale-while-revalidate=86400',
          },
        ],
      },
      {
        // /pcgamer e /pcgamer/[sku]: estoque ao vivo — sem cache longo para refletir vendas na hora
        source: '/pcgamer',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=15, stale-while-revalidate=30',
          },
        ],
      },
      {
        source: '/pcgamer/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=15, stale-while-revalidate=30',
          },
        ],
      },
      {
        // Home: regex explicito (rota raiz as vezes nao pega com
        // source: /((?!admin|api|_next).*) por causa do catch-all do Next.js)
        source: '/',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, s-maxage=300, stale-while-revalidate=86400',
          },
        ],
      },
      {
        // /admin/* e /api/* NUNCA cache (sessoes e cron endpoints sao criticos)
        source: '/admin/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'private, no-store, no-cache, must-revalidate',
          },
        ],
      },
      {
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'private, no-store, no-cache, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
