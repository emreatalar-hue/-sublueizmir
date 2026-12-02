import { notFound } from 'next/navigation';
import { CATN, SITE, SERVIS, SLUGS, IG_GENERAL, DISTRICTS, short, wa, img } from '@/lib/site';
import { liveCatalog } from '@/lib/sunucu';
import { meta } from '@/lib/meta';
import { Shell, BuyBlock, Card, Videos, Insta, Modes, Share, StickyBar, RecentlyViewed, Yorumlar, JsonLd, InlineScript, js, ext } from '@/components/parcalar';
import { Ic, pickIcon, Truck, Pin, Shield } from '@/components/ikonlar';

export const revalidate = 600;
export const dynamicParams = false; // tanımsız ürün adresi → 404

export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const p = liveCatalog().PM[slug];
  if (!p) return {};
  return meta(`urunler/${slug}.html`, `/urunler/${slug}`, `${p.name} | SUBLUE İzmir`, [...p.intro].slice(0, 155).join(''));
}

export default async function Urun({ params }) {
  const { slug } = await params;
  const cat = liveCatalog();
  const p = cat.PM[slug];
  if (!p) notFound();

  // galeri: büyük görsel 1600 px, küçük önizleme 160 px, büyütme penceresi 2400 px
  const gal = (p.imgs.length ? p.imgs : [p.card]).map((u) => ({ main: img(u, 1600), thumb: img(u, 160), zoom: img(u, 2400) }));
  const vs = cat.VARIANTS[p.slug];
  const rel = cat.PRODUCTS.filter((q) => q.cat === p.cat && q.slug !== p.slug);
  const ins = cat.isIn(p);
  const nv = (p.videos || []).length;

  const pld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, brand: { '@type': 'Brand', name: 'SUBLUE' }, description: p.intro, category: CATN[p.cat], image: gal.slice(0, 3).map((g) => g.main) };
  if (vs) {
    pld.offers = vs.map((v) => ({ '@type': 'Offer', name: v.n, url: v.u, price: v.p.toFixed(2), priceCurrency: 'TRY',
      availability: 'https://schema.org/' + (v.s ? 'InStock' : 'OutOfStock'), seller: { '@type': 'Organization', name: 'Su Altı Scooter (Batı Teknoloji)' } }));
  }
  const bc = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: SITE + '/' },
    { '@type': 'ListItem', position: 2, name: CATN[p.cat], item: SITE + '/#' + p.cat },
    { '@type': 'ListItem', position: 3, name: p.name, item: `${SITE}/urunler/${p.slug}` }] };
  const faq = p.faq || [];
  const faqLd = faq.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })) } : null;

  const tabs = [
    ['ozellik', 'Özellikler', <div className="feats">{p.features.map(([t, d], i) => (
      <div key={i} className="feat"><div className="f-ic"><Ic n={pickIcon(t) !== 'star' ? pickIcon(t) : pickIcon(d)} /></div><h3>{t}</h3><p>{d}</p></div>))}</div>],
    ['teknik', 'Teknik Özellikler', <div className="tech">
      <table className="specs"><tbody>{p.specs.map(([a, b], i) => <tr key={i}><th><Ic n={pickIcon(a)} size={18} /> {a}</th><td>{b}</td></tr>)}</tbody></table>
      {p.box && <div className="boxl"><h3><Ic n="box" /> Kutu içeriği</h3><ul>{p.box.map((x, i) => <li key={i}><Ic n="check" size={18} /> {x}</li>)}</ul></div>}
    </div>],
    ['video', `Videolar (${nv})`, <Videos p={p} />],
    ['instagram', 'Instagram', <Insta p={p} general={IG_GENERAL} />],
  ];

  return (
    <Shell cat={cat} waMsg={`Merhaba, ${p.name} hakkında bilgi almak istiyorum.`}>
      <div className="wrap crumbs"><a href="/">Ana Sayfa</a> › <a href={`/#${p.cat}`}>{CATN[p.cat]}</a> › {short(p)}</div>
      <section className="wrap phead">
        <small>{CATN[p.cat]}</small><h1>{p.name}</h1><p className="tag">{p.tagline}</p><p className="pint">{p.intro}</p>
        <div className="badges">
          <span className={`bdg ${ins ? 'in' : 'out'}`}>{ins ? '● Stokta' : '● Stokta yok'}</span>
          <span className="bdg dl"><Truck /> Türkiye&apos;nin her yerine aynı gün kargo</span>
          <span className="bdg dl"><Pin /> {DISTRICTS}</span>
          <span className="bdg"><Shield /> 2 yıl resmi dağıtıcı garantili</span>
        </div>
      </section>
      <section className="wrap pd">
        <div className="gal">
          <img id="main-img" className="zoomable" src={gal[0].main} alt={p.name} title="Büyütmek için tıklayın" data-zoom={gal[0].zoom} />
          <div className="thumbs">{gal.length > 1 && gal.map((g, i) => (
            <img key={i} src={g.thumb} data-full={g.main} data-zoom={g.zoom} loading={i > 5 ? 'lazy' : undefined} width="72" height="72" alt={`${p.name} görsel ${i + 1}`} />))}</div>
        </div>
        <div className="info">
          <div className="hl">{p.highlights.map(([a, b], i) => <div key={i}><Ic n={pickIcon(b + ' ' + a)} size={28} /><b>{a}</b><span>{b}</span></div>)}</div>
          {!vs && p.colors.length > 0 && <div className="colors"><span>Renkler / Versiyonlar:</span> {p.colors.join(' · ')}</div>}
          <div className="buy"><BuyBlock p={p} cat={cat} /></div>
          <Share p={p} />
        </div>
        {faq.length > 0 && (
          <section className="pfaq" aria-labelledby="pfaq-h">
            <h2 id="pfaq-h"><Ic n="star" size={18} /> Sık sorulan sorular</h2>
            {faq.map((x, i) => <details key={i} open={i === 0}><summary>{x.q}</summary><p>{x.a}</p></details>)}
            <p className="pfaq-more">Başka sorunuz mu var? <a href={wa('Merhaba, ' + p.name + ' hakkında bir sorum var.')} {...ext} data-ev="whatsapp_click">WhatsApp&apos;tan sorun</a> · <a href="/sss">Tüm sorular</a></p>
          </section>
        )}
      </section>
      <section className="wrap sec"><Modes p={p} /></section>
      <section className="wrap sec ptabs">
        <div className="tabbar" role="tablist">{tabs.map(([k, lbl], i) => <button key={k} type="button" role="tab" data-t={k} className={i === 0 ? 'on' : undefined}>{lbl}</button>)}</div>
        {tabs.map(([k, lbl, c]) => <div key={k} className="pane" id={`t-${k}`} data-t={k}><h2 className="pane-h">{lbl}</h2>{c}</div>)}
      </section>
      <Yorumlar p={p} />
      <section className="wrap sec cta reveal"><BuyBlock p={p} cat={cat} /></section>
      {rel.length > 0 && <section className="wrap sec"><h2>Aynı kategoride</h2><div className="grid">{rel.map((q) => <Card key={q.slug} p={q} cat={cat} />)}</div></section>}
      <section className="wrap sec reveal">
        <div className="svc"><div><h2><Ic n="shield" /> Servis ve teknik destek</h2><p>{short(p)} için bakım, onarım, yedek parça ve garanti işlemlerinde yetkili servise ulaşın.</p></div>
          <a className="btn btn-alt" href={SERVIS} {...ext}>Servis</a></div>
      </section>
      <RecentlyViewed />
      <StickyBar p={p} cat={cat} />
      <InlineScript code={`window.CUR=${js({ slug: p.slug, n: p.name, u: `urunler/${p.slug}`, t: p.tagline })};`} />
      <JsonLd data={pld} /><JsonLd data={bc} />{faqLd && <JsonLd data={faqLd} />}
    </Shell>
  );
}
