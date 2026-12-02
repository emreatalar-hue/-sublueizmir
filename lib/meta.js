// Sayfa başlığı, açıklama, kanonik adres ve Open Graph etiketleri (Next.js Metadata API)
import { SITE, seo } from './site.js';

/**
 * @param {string} oldPath  content/seo.json anahtarı (eski statik sitedeki yol, ör. "urunler/vapor.html")
 * @param {string} path     yeni temiz adres (ör. "/urunler/vapor")
 */
export function meta(oldPath, path, title, desc, { noindex = false } = {}) {
  const s = seo(oldPath, title, desc);
  const url = SITE + (path === '/' ? '/' : path);
  return {
    title: { absolute: s.title },
    description: s.desc,
    alternates: noindex ? undefined : { canonical: url },
    robots: noindex ? { index: false } : undefined,
    openGraph: { type: 'website', siteName: 'SUBLUE İzmir', title: s.title, description: s.desc, url, locale: 'tr_TR', images: [SITE + '/assets/og.jpg'] },
    twitter: { card: 'summary_large_image' },
  };
}
