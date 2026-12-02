import { SITE, SLUGS, GUIDES } from '@/lib/site';

export default function sitemap() {
  const paths = ['', '/aksesuarlar', '/karsilastirma', '/sss', '/iletisim', '/gizlilik', '/cerez-politikasi', '/rehber',
    ...SLUGS.map((s) => `/urunler/${s}`), ...GUIDES.map((g) => `/rehber/${g.slug}`)];
  return paths.map((p) => ({ url: SITE + (p || '/'), lastModified: '2026-12-02' }));
}
