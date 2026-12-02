import { SITE, SLUGS, GUIDES } from '@/lib/site';
const GDATE = Object.fromEntries(GUIDES.map((g) => [`/rehber/${g.slug}`, g.updated || g.date]));

export default function sitemap() {
  const paths = ['', '/aksesuarlar', '/karsilastirma', '/sss', '/iletisim', '/gizlilik', '/cerez-politikasi', '/rehber',
    ...SLUGS.map((s) => `/urunler/${s}`), ...GUIDES.map((g) => `/rehber/${g.slug}`)];
  return paths.map((p) => ({ url: SITE + (p || '/'), lastModified: GDATE[p] || '2026-12-02' }));
}
