import { CATEGORIES, CATN, CONTACT, HOME, INSTAGRAM, IG_HANDLE, ORG, ORG_ID, SITE, srcset, olcu, WA, wa, img, newestGuides, waBilgi } from '@/lib/site';
import { liveCatalog } from '@/lib/sunucu';
import { meta } from '@/lib/meta';
import { Shell, Card, GuideCard, RecentlyViewed, JsonLd, InlineScript, js, ext } from '@/components/parcalar';
import { IgIcon, Chat } from '@/components/ikonlar';

export const revalidate = 600; // fiyat/stok değişince sayfa en geç 10 dk içinde yenilenir

export const metadata = meta('', '/', 'SUBLUE İzmir | Su Altı Scooter, Sea Scooter ve Havuz Robotu',
  "SUBLUE VAPOR, Navbow, MixPro, Mix su altı scooter'ları, H1 su geçirmez telefon kılıfları ve BN Pro havuz robotları. Türkçe ürün bilgileri, karşılaştırma ve WhatsApp destek.");

const FINDER_Q = [
  ['1', '1. Nerede kullanacaksınız?', 'yer', [['tekne', 'Tekne / yat'], ['dalis', 'Denizde dalış ve şnorkel'], ['havuz', 'Havuz ve plaj'], ['temizlik', 'Havuz temizliği'], ['cekim', 'Su altı fotoğraf / video']]],
  ['2', '2. Kim kullanacak?', 'kim', [['yetiskin', 'Yetişkin, deneyimli'], ['aile', 'Aile (14 yaş ve üzeri)'], ['cocuk', 'Çocuk (6 yaş ve üzeri) / yeni başlayan']]],
  ['3', '3. Sizin için en önemlisi?', 'oncelik', [['hiz', 'Hız ve güç'], ['hafif', 'Hafiflik ve taşınabilirlik'], ['sure', 'Uzun kullanım süresi']]],
];

export default function Home() {
  const cat = liveCatalog();
  const hero = cat.PRODUCTS.filter((p) => ['vapor-pro', 'vapor', 'navbow', 'mixpro'].includes(p.slug));
  const FD = Object.fromEntries(cat.PRODUCTS.map((p) => [p.slug, { n: p.name, t: p.tagline, u: `/urunler/${p.slug}`, s: cat.isIn(p) }]));
  return (
    <Shell cat={cat}>
      <section className="hero">
        {hero.map((p, i) => {
          const s = p.hero || p.imgs[0];
          // gerçek <img>: tarayıcı ilk görseli erkenden ve ekrana uygun boyutta yükler (LCP)
          return (
            <a key={p.slug} className="slide" href={`/urunler/${p.slug}`}>
              <img className="slide-bg" src={img(s, 1600)} srcSet={srcset(s)} sizes="(max-width: 860px) 100vw, 50vw" {...olcu(s)} alt=""
                decoding="async" fetchPriority={i === 0 ? 'high' : undefined} loading={i < 2 ? 'eager' : 'lazy'} />
              <div><small>{CATN[p.cat]}</small><p className="slide-t">{p.name}</p><p>{p.tagline}</p><span className="btn">Keşfet</span></div>
            </a>
          );
        })}
      </section>
      <section className="wrap intro">
        <h1>SUBLUE İzmir: Su Altı Scooter ve Havuz Robotları</h1>
        <p>SUBLUE&apos;nun su altı scooter&apos;ları, çocuk ve aile modelleri, su altı telefon kılıfları ve kablosuz havuz robotları. Her modelin teknik değerleri Türkçe; fiyat ve stok sualtiscooter.com&apos;dan güncel gelir.</p>
        <div className="intro-btns"><a className="btn" href="/karsilastirma">Modelleri Karşılaştır</a><a className="btn btn-wa" href={wa(waBilgi('Bana uygun su altı scooter modeli'))} {...ext}>WhatsApp&apos;tan Danışın</a></div>
      </section>
      <section className="wrap sec why">
        <div><b>12 model</b><span>Scooter, kılıf ve havuz robotu</span></div><div><b>Türkçe bilgi</b><span>Tüm özellikler ve teknik tablolar</span></div>
        <div><b>Faturalı, garanti belgeli</b><span>Satış sualtiscooter.com&apos;da</span></div><div><b>Bayraklı&apos;da bayi</b><span>WhatsApp, telefon, randevu</span></div>
      </section>
      <section className="wrap sec reveal" id="model-bulucu">
        <div className="finder">
          <div className="f-head"><h2>Size hangi model uygun?</h2><p>Üç soruyu yanıtlayın, size en uygun SUBLUE ürününü önerelim.</p></div>
          {FINDER_Q.map(([step, h, k, opts]) => (
            <div key={step} className="f-step" data-step={step} hidden={step !== '1'}>
              <h3>{h}</h3><div className="f-opts">{opts.map(([v, l]) => <button key={v} data-k={k} data-v={v}>{l}</button>)}</div>
            </div>
          ))}
          <div className="f-res" hidden />
        </div>
      </section>
      <section className="wrap sec reveal">
        <div className="sec-h"><h2>Rehber &amp; Bilgi</h2><a className="more-l" href="/rehber">Tüm yazılar →</a></div>
        <p className="lead">Model seçimi, güvenli kullanım, batarya bakımı, uçakla seyahat ve su altı çekimi üzerine yazılar.</p>
        <div className="gcards">{newestGuides(3).map((g) => <GuideCard key={g.slug} g={g} />)}</div>
      </section>
      <RecentlyViewed />
      <section className="wrap sec">
        <div className="wa-box">
          <div className="wa-l"><div className="wa-ic"><Chat /></div><div>
            <h2>Sorunuz mu var? WhatsApp&apos;tan yazın</h2>
            <p>Model seçimi, fiyat, stok ve servis için ekibimiz WhatsApp&apos;ta. Bir konu seçin, mesajınız hazır gelsin.</p>
            <p className="wa-num">{CONTACT.gsm} · {CONTACT.saat}</p>
          </div></div>
          <div className="wa-r">
            {HOME.waTopics.map((t) => <a key={t.label} className="wa-chip" href={wa(t.msg)} {...ext}>{t.label}</a>)}
            <a className="btn btn-wa" href={wa(waBilgi('SUBLUE ürünleri'))} {...ext}>WhatsApp&apos;ı Aç</a>
          </div>
        </div>
      </section>
      {CATEGORIES.map((c) => (
        <section key={c.key} id={c.key} className="wrap sec">
          <h2>{c.name}</h2><p className="lead">{c.desc}</p>
          <div className="grid">{cat.PRODUCTS.filter((p) => p.cat === c.key).map((p) => <Card key={p.slug} p={p} cat={cat} />)}</div>
        </section>
      ))}
      <section className="wrap sec reveal">
        <a className="ig-box" href={INSTAGRAM} {...ext}>
          <div className="ig-ic"><IgIcon /></div>
          <div><h2>@{IG_HANDLE}</h2><p>Sublue Türkiye hesabında yeni ürünler, kampanyalar, fuar haberleri ve kullanıcı videoları paylaşılıyor.</p></div>
          <span className="btn btn-ig">Instagram&apos;da Takip Et</span>
        </a>
      </section>
      <section className="wrap sec acc-cta dusk-sec"><h2>Aksesuarlar</h2><p className="lead">Bataryalar, şarj cihazları, sırt çantaları ve çekim aksesuarları.</p><a className="btn" href="/aksesuarlar">Tüm Aksesuarlar</a></section>
      <InlineScript code={`window.FINDER=${js(FD)};window.WA=${js(WA)};`} />
      <JsonLd data={ORG} /><JsonLd data={{ '@context': 'https://schema.org', '@type': 'WebSite', name: 'SUBLUE İzmir', url: SITE + '/', inLanguage: 'tr-TR', publisher: { '@id': ORG_ID } }} />
    </Shell>
  );
}
