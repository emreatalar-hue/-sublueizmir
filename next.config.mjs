/** @type {import('next').NextConfig} */
const SECURITY = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
  // İçerik Güvenlik Politikası önce yalnızca "rapor" modunda: hiçbir şeyi engellemez, tarayıcı konsolunda ihlalleri gösterir.
  // Bir hafta sorunsuz çalışınca anahtar 'Content-Security-Policy' yapılarak zorunlu hâle getirilebilir.
  { key: 'Content-Security-Policy-Report-Only', value: [
    "default-src 'self'", "base-uri 'self'", "object-src 'none'", "frame-ancestors 'self'", "form-action 'self'",
    "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.instagram.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.g.doubleclick.net https://www.google.com",
    "frame-src https://www.youtube-nocookie.com https://www.instagram.com https://www.google.com https://maps.google.com",
    'report-uri /api/csp'].join('; ') },
];

export default {
  poweredByHeader: false,
  reactStrictMode: true,
  compress: true,
  // 1024 MB bellekle derleme: tek işçi (küçük site; derleme süresi birkaç saniye uzar).
  // Next.js 16 varsayılan olarak Turbopack ile derler; webpackMemoryOptimizations yalnız `next build --webpack` ile etkilidir.
  experimental: { cpus: 1, webpackMemoryOptimizations: true },
  // içerik dosyaları sunucuda çalışma anında okunur
  outputFileTracingIncludes: { '/**': ['./content/**/*'] },
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY },
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
      // kendi sunucumuzdaki görseller (public/img) değişmez: 1 yıl önbellek
      { source: '/img/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      { source: '/img/manifest.json', headers: [{ key: 'Cache-Control', value: 'no-store' }, { key: 'X-Robots-Tag', value: 'noindex' }] },
      { source: '/assets/app.js', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ];
  },
  // Eski adresler sunucu içinde yeni karşılıklarına bağlanır (yönlendirme değil). proxy.js'te değil burada: iç yeniden yazım
  // istek adresinden/X-Forwarded-Proto başlığından bağımsızdır (proxy'deki rewrite https iç isteğe dönüp 500 verebiliyordu).
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/api/:ad([^/.]+)\\.php', destination: '/api/:ad' },
        { source: '/favicon.ico', destination: '/assets/favicon.svg' },
      ],
    };
  },
};
