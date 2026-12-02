/** @type {import('next').NextConfig} */
const SECURITY = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
];

export default {
  poweredByHeader: false,
  reactStrictMode: true,
  compress: true,
  // içerik dosyaları sunucuda çalışma anında okunur
  outputFileTracingIncludes: { '/**': ['./content/**/*'] },
  async headers() {
    return [
      { source: '/:path*', headers: SECURITY },
      { source: '/assets/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=604800' }] },
    ];
  },
};
