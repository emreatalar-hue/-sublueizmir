// Kategori ve yerel açılış sayfaları: /su-alti-scooter, /havuz-robotu, /su-alti-goruntuleme, /izmir-su-alti-scooter
// Metinler content/kategoriler.json'dan gelir; ürün listesi canlı fiyat/stokla gösterilir.
import { notFound } from 'next/navigation';
import { CATEGORIES, CATN, GUIDES, KPAGES, SITE, cleanLinks, wa, ogImage } from '@/lib/site';
import { tl } from '@/lib/util';
import { liveCatalog } from '@/lib/sunucu';
import { meta } from '@/lib/meta';
import { Shell, Card, GuideCard, JsonLd, ext } from '@/components/parcalar';

export const revalidate = 600;
export const dynamicParams = false; // tanımsız adres → 404

export function generateStaticParams() {
  return KPAGES.map((k) => ({ kategori: k.slug }));
}

const find = (slug) => KPAGES.find((k) => k.slug === slug);

export async function generateMetadata({ params }) {
  const { kategori } = await params;
  const k = find(kategori);
  if (!k) return {};
  const p0 = (k.products || []).map((s) => liveCatalog().PM[s]).find(Boolean);
  return meta(`${k.slug}.html`, `/${k.slug}`, k.title, k.desc, p0 ? { image: ogImage(p0.hero || p0.imgs[0] || p0.card, k.h1) } : {});
}

export default async function Kategori({ params }) {
  const { kategori } = await params;
  const k = find(kategori);
  if (!k) notFound();
  const cat = liveCatalog();
  const prods = (k.products || []).map((s) => cat.PM[s]).filter(Boolean);
  // ürünler kategori sırasına göre gruplanır; her grup kendi başlığıyla (ör. /su-alti-scooter#amiral)
  const groups = CATEGORIES.map((c) => [c, prods.filter((p) => p.cat === c.key)]).filter(([, ps]) => ps.length);
  const shown = groups.flatMap(([, ps]) => ps); // ItemList sayfadaki sırayla aynı
  const guides = (k.guides || []).map((s) => GUIDES.find((g) => g.slug === s)).filter(Boolean);
  const faq = k.faq || [];
  const url = `${SITE}/${k.slug}`;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: k.h1, description: k.desc, url,
      mainEntity: { '@type': 'ItemList', itemListElement: shown.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/urunler/${p.slug}`, name: p.name })) } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: k.h1, item: url }] },
  ];
  if (faq.length) ld.push({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) });

  return (
    <Shell cat={cat} waMsg={`Merhaba, ${k.h1} hakkında bilgi almak istiyorum.`}>
      <nav className="wrap crumbs" aria-label="Konum"><a href="/">Ana Sayfa</a> › {k.h1}</nav>
      <section className="wrap sec narrow kintro">
        <h1>{k.h1}</h1>
        <div className="kbody" dangerouslySetInnerHTML={{ __html: cleanLinks(k.intro || '') }} />
      </section>
      {groups.map(([c, ps]) => (
        <section key={c.key} className="wrap sec" id={c.key}>
          <h2>{c.name}</h2>
          <div className="grid">{ps.map((p) => <Card key={p.slug} p={p} cat={cat} />)}</div>
        </section>
      ))}
      {k.priceH2 && shown.length > 0 && (
        // canlı fiyat listesi: sualtiscooter.com beslemesinden (30 dk'da bir), elle yazılmış fiyat yok
        <section className="wrap sec narrow ksec" id="fiyatlar">
          <h2>{k.priceH2}</h2>
          <div className="tbl-wrap"><table className="ptab">
            <thead><tr><th scope="col">Model</th><th scope="col">Sınıf</th><th scope="col">Güncel fiyat</th><th scope="col">Durum</th></tr></thead>
            <tbody>{shown.map((p) => {
              const vs = cat.VARIANTS[p.slug] || [];
              const ps = vs.map((v) => v.p).filter((x) => x > 0);
              const ins = cat.isIn(p);
              return (
                <tr key={p.slug}>
                  <th scope="row"><a href={`/urunler/${p.slug}`}>{p.name}</a></th>
                  <td>{CATN[p.cat]}</td>
                  <td>{ps.length ? <>{new Set(ps).size > 1 ? `${tl(Math.min(...ps))}'den başlayan` : tl(ps[0])}</> : 'Bize sorun'}</td>
                  <td>{ins ? 'Stokta' : 'Stokta yok · talep edin'}</td>
                </tr>
              );
            })}</tbody>
          </table></div>
          <p className="muted"><small>Fiyatlar KDV dahildir ve sualtiscooter.com mağazasından otomatik alınır (son güncelleme: {cat.priceDate}). Satın alma sırasında mağazadaki fiyat geçerlidir.</small></p>
        </section>
      )}
      {(k.sections || []).map((s) => (
        <section key={s.id} className="wrap sec narrow ksec" id={s.id}>
          <h2>{s.h2}</h2>
          <div className="kbody" dangerouslySetInnerHTML={{ __html: cleanLinks(s.html || '') }} />
        </section>
      ))}
      {faq.length > 0 && (
        <section className="wrap sec narrow pfaq" aria-labelledby="kfaq-h">
          <h2 id="kfaq-h">Sık sorulan sorular</h2>
          {faq.map((x, i) => <details key={i} open={i === 0}><summary>{x.q}</summary><p>{x.a}</p></details>)}
        </section>
      )}
      {guides.length > 0 && <section className="wrap sec"><h2>İlgili rehberler</h2><div className="gcards">{guides.map((g) => <GuideCard key={g.slug} g={g} />)}</div></section>}
      <section className="wrap sec reveal">
        <div className="svc"><div><h2>Hangisini alacağınızdan emin değil misiniz?</h2><p>Nerede ve kimin kullanacağını yazın, modeli birlikte seçelim.</p></div>
          <a className="btn btn-wa" href={wa(`Merhaba, ${k.h1} için model önerisi almak istiyorum.`)} {...ext} data-ev="whatsapp_click">WhatsApp&apos;tan Danışın</a></div>
      </section>
      {ld.map((d, i) => <JsonLd key={i} data={d} />)}
    </Shell>
  );
}
