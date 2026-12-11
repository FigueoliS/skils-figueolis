/** @type {import('next').NextConfig} */

// CSP em modo Report-Only: o Next injeta scripts inline sem nonce, então a política
// precisa de 'unsafe-inline' em script-src. Em Report-Only nada é bloqueado; depois de
// publicar e observar o console sem violações, troque a chave para 'Content-Security-Policy'.
// O painel chama a API por Server Actions; connect-src com a origem dela cobre o que rodar no navegador.
const isDev = process.env.NODE_ENV !== 'production';
const apiOrigin = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333').origin;
  } catch {
    return '';
  }
})();
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin}${isDev ? ' ws:' : ''}`.trim(),
  "frame-src 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join('; ');
const permissionsPolicy = 'camera=(), microphone=(), geolocation=(), payment=(), usb=()';
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@{{SIGLA}}/shared'],
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Permissions-Policy', value: permissionsPolicy },
          { key: 'Content-Security-Policy-Report-Only', value: csp },
          { key: 'Referrer-Policy', value: 'no-referrer' },
          // The panel renders personal data: never let a proxy or the browser
          // keep a copy on disk.
          { key: 'Cache-Control', value: 'no-store, private' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
};

export default nextConfig;
