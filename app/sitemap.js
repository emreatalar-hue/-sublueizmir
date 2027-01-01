import { SITE, SLUGS, GUIDES, KPAGES, PRICE_DATE } from '@/lib/site';
// lastmod: rehberlerde güncelleme/yayın tarihi; ürünlerde son fiyat tarihi; diğer sayfalarda en yeni içerik tarihi
const GDATE = Object.fromEntries(GUIDES.map((g) => [`/rehber/${g.slug}`, g.updated || g.date]));
const newest = (...d) => d.filter(Boolean).sort().pop();
const NEWEST_GUIDE = newest(...Object.values(GDATE));

export default function sitemap() {
  const genel = newest(NEWEST_GUIDE, PRICE_DATE, '2027-01-01');
  const rows = [
    ['', genel], ['/aksesuarlar', genel], ['/karsilastirma', newest(PRICE_DATE, '2027-01-01')], ['/sss', '2027-01-01'], ['/hakkimizda', '2027-01-01'], ['/iletisim', '2027-01-01'],
    ['/gizlilik', '2026-12-04'], ['/cerez-politikasi', '2026-12-04'], ['/rehber', NEWEST_GUIDE],
    ...KPAGES.map((k) => [`/${k.slug}`, k.updated || '2026-12-04']),
    ...SLUGS.map((s) => [`/urunler/${s}`, newest(PRICE_DATE, '2027-01-01')]),
    ...Object.entries(GDATE),
  ];
  return rows.map(([p, d]) => ({ url: SITE + (p || '/'), lastModified: d }));
}
