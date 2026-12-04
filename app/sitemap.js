import { SITE, SLUGS, GUIDES, KPAGES } from '@/lib/site';
const GDATE = Object.fromEntries(GUIDES.map((g) => [`/rehber/${g.slug}`, g.updated || g.date]));

export default function sitemap() {
  const paths = ['', '/aksesuarlar', '/karsilastirma', '/sss', '/iletisim', '/gizlilik', '/cerez-politikasi', '/rehber',
    ...KPAGES.map((k) => `/${k.slug}`), ...SLUGS.map((s) => `/urunler/${s}`), ...GUIDES.map((g) => `/rehber/${g.slug}`)];
  return paths.map((p) => ({ url: SITE + (p || '/'), lastModified: GDATE[p] || '2026-12-02' }));
}
