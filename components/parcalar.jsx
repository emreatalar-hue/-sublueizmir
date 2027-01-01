// Ortak sayfa parçaları: üst bar, menü, alt bilgi, ürün kartı, satın alma kutusu, video oynatıcı, Instagram…
// Hepsi sunucu bileşenidir; etkileşimler public/assets/app.js tarafından eklenir (aynı sınıf adları).
import { Fragment } from 'react';
import { tl, pyRound, quote } from '@/lib/util';
import { CATEGORIES, catPage, KPAGES, CONTACT, SERVIS, INSTAGRAM, IG_HANDLE, SS, SITE, GUIDES, GCATN, OOS_TXT, DISTRICTS, gosterilenYorumlar, kaynakAdi, kaynakOzet, trDate, short, wa, img, srcset, olcu, waBilgi, WA_STOK } from '@/lib/site';
import { Logo, IgIcon, Truck, Pin, Shield, Chat, Ic } from './ikonlar';

/** <script> içine güvenle gömülecek JSON */
export const js = (o) => JSON.stringify(o).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
export const JsonLd = ({ data }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: js(data) }} />;
export const InlineScript = ({ code }) => <script dangerouslySetInnerHTML={{ __html: code }} />;
const ext = { target: '_blank', rel: 'noopener' };
/** Telif yılı: İstanbul saatine göre güncel yıl (derlemede ve her ISR yenilemesinde yeniden hesaplanır) */
const yilIstanbul = () => new Intl.DateTimeFormat('en', { timeZone: 'Europe/Istanbul', year: 'numeric' }).format(new Date());

/** E-posta adresi, botlardan gizlenmiş (app.js tıklanınca mailto açar) */
export function Email({ cls = '' }) {
  const [u, d] = CONTACT.eposta.split('@');
  const rev = (s) => [...s].reverse().join('');
  return (
    <a className={`em ${cls}`} href="#" data-u={rev(u)} data-d={rev(d)} rel="nofollow">
      {u}<span className="at">@</span>
      <span className="hidden-d" dangerouslySetInnerHTML={{ __html: [...d].map((c) => `&#${c.codePointAt(0)};`).join('') }} />
    </a>
  );
}
export function emailHtml() {
  const [u, d] = CONTACT.eposta.split('@');
  const rev = (s) => [...s].reverse().join('');
  return `<a class="em " href="#" data-u="${rev(u)}" data-d="${rev(d)}" rel="nofollow">${u}<span class="at">&#64;</span><span class="hidden-d">${[...d].map((c) => `&#${c.codePointAt(0)};`).join('')}</span></a>`;
}

/** Arama kutusunun veri listesi */
function searchData(cat) {
  return [
    ...cat.PRODUCTS.map((p) => ({ n: p.name, c: CATEGORIES.find((c) => c.key === p.cat).name, t: p.summary || p.tagline, u: `urunler/${p.slug}`, s: cat.isIn(p) })),
    { n: 'Aksesuarlar', c: 'Sayfa', t: 'Batarya, şarj cihazı, sırt çantası, kamera aksesuarları', u: 'aksesuarlar', s: true },
    { n: 'Model Karşılaştırma', c: 'Sayfa', t: 'Hız, süre, derinlik karşılaştırması', u: 'karsilastirma', s: true },
    { n: 'Sıkça Sorulan Sorular', c: 'Sayfa', t: 'Teslimat, şarj, uçuş, servis', u: 'sss', s: true },
    { n: 'İletişim', c: 'Sayfa', t: 'Adres, telefon, harita', u: 'iletisim', s: true },
    { n: 'Hakkımızda', c: 'Sayfa', t: 'Batı Teknoloji, Erke Marine bayiliği, satış ve servis', u: 'hakkimizda', s: true },
    { n: 'Rehber & Bilgi', c: 'Sayfa', t: 'Kullanım, güvenlik, bakım, seyahat rehberleri', u: 'rehber', s: true },
    ...GUIDES.map((g) => ({ n: g.title, c: 'Rehber', t: [...g.desc].slice(0, 90).join(''), u: `rehber/${g.slug}`, s: true })),
  ];
}

/** Sayfa iskeleti: üst bar + menü + <main> + alt bilgi + WhatsApp düğmesi */
export function Shell({ cat, waMsg = waBilgi('SUBLUE ürünleri'), children }) {
  const waLink = wa(waMsg);
  return (
    <>
      <a className="skip" href="#icerik">İçeriğe geç</a>
      <div className="topbar"><div className="wrap">
        <span>WhatsApp: <a href={waLink} {...ext} data-ev="whatsapp_click">{CONTACT.gsm}</a> · {CONTACT.saat}</span>
        <b className="open-now" data-open="" hidden />
        <a className="tb-ig" href={INSTAGRAM} {...ext}><IgIcon />@{IG_HANDLE}</a>
      </div></div>
      <header className="hdr">
        <div className="wrap hdr-in">
          <a className="logo" href="/" aria-label="SUBLUE İzmir ana sayfa"><Logo /><span>İzmir</span></a>
          <div className="hdr-act">
            <button type="button" className="srch-btn" aria-label="Ürün ara">🔍</button>
            <button className="burger" type="button" aria-label="Menü" aria-expanded="false">☰</button>
          </div>
          <nav className="nav" aria-label="Ana menü">
            <div className="dd">
              <button type="button" className="dd-btn" aria-expanded="false">Ürünler <span className="car">▾</span></button>
              <div className="mega">
                {CATEGORIES.map((c) => (
                  <div className="mcol" key={c.key}>
                    <a className="mcat" href={catPage(c.key)}>{c.name}</a>
                    {cat.PRODUCTS.filter((p) => p.cat === c.key).map((p) => <a key={p.slug} href={`/urunler/${p.slug}`}>{short(p).replace('SUBLUE ', '')}</a>)}
                  </div>
                ))}
              </div>
            </div>
            <a href="/aksesuarlar">Aksesuarlar</a><a href="/karsilastirma">Karşılaştır</a><a href="/rehber">Rehber</a><a href="/sss">SSS</a>
            <a href={SERVIS} {...ext}>Servis</a><a href="/iletisim">İletişim</a>
          </nav>
        </div>
      </header>
      <main id="icerik" tabIndex={-1}>{children}</main>
      <footer className="ftr">
        <div className="wrap ftr-in">
          <div>
            <div className="logo"><Logo /><span>İzmir</span></div>
            <p>Su altı scooter&apos;ları, havuz robotları ve su altı görüntüleme ekipmanları.</p>
            <p className="fc">{CONTACT.adres}<br />Tel: <a href={`tel:${CONTACT.tel_href}`}>{CONTACT.tel}</a><br />WhatsApp: <a href={waLink} {...ext}>{CONTACT.gsm}</a><br /><Email /><br />{CONTACT.saat}</p>
          </div>
          <div><h2>Ürünler</h2>{cat.PRODUCTS.map((p) => <a key={p.slug} href={`/urunler/${p.slug}`}>{short(p)}</a>)}</div>
          <div>
            <h2>Kurumsal</h2>
            <a href={INSTAGRAM} {...ext}>Instagram · @{IG_HANDLE}</a><a href="/aksesuarlar">Aksesuarlar</a><a href="/karsilastirma">Model Karşılaştırma</a>
            <a href="/rehber">Rehber &amp; Bilgi</a><a href="/sss">Sıkça Sorulan Sorular</a><a href="/hakkimizda">Hakkımızda</a><a href="/iletisim">İletişim</a><a href={SERVIS} {...ext}>Servis</a>
            <a href="/gizlilik">Gizlilik</a><a href="/cerez-politikasi">Çerez Politikası</a><button type="button" className="ck-open flink">Çerez Ayarları</button>
            <a href={SS} {...ext}>Online Mağaza</a><a href={`${SS}/satis-sozlesmesi`} {...ext}>Mesafeli Satış Sözleşmesi</a><a href={`${SS}/ariza-iade-takibi`} {...ext}>Arıza / İade / Cayma Formu</a><a href={`${SS}/kvkk`} {...ext}>Mağaza KVKK Metni</a>
          </div>
          {KPAGES.length > 0 && <div><h2>Kategoriler</h2>{KPAGES.map((k) => <a key={k.slug} href={`/${k.slug}`}>{k.h1.split(':')[0]}</a>)}</div>}
        </div>
        <div className="wrap legal">
          <p><b>Bu site Sublue Türkiye Dağıtıcısı Erke Marine&apos;in İzmir bayisi Batı Teknoloji Elektronik Ticaret Limited Şirketi tarafından işletilmektedir.</b></p>
          <p className="kunye">Unvan: {CONTACT.unvan} · Vergi Dairesi: {CONTACT.vergi_dairesi} · VKN: {CONTACT.vkn}{CONTACT.mersis ? <> · MERSİS: {CONTACT.mersis}</> : null}{CONTACT.kep ? <> · KEP: {CONTACT.kep}</> : null}{CONTACT.oda ? <> · Meslek odası: {CONTACT.oda}</> : null}{CONTACT.etbis ? ' · ETBİS\'e kayıtlıdır' : ''} · Adres: {CONTACT.adres}</p>
          <p>SUBLUE ve ilgili ürün adları SUBLUE&apos;nun markalarıdır. Online satışlar şirketimizin sualtiscooter.com mağazası üzerinden gerçekleştirilir. © {yilIstanbul()} sublueizmir.com</p>
        </div>
        <button type="button" className="totop" aria-label="Yukarı çık">↑</button>
        <div className="ck" role="dialog" aria-live="polite" aria-label="Çerez tercihleri" hidden>
          <div className="ck-in">
            <div><b>Çerezler</b><p>Zorunlu çerezler kullanıyoruz. Instagram, harita ve istatistik (Google Analytics) çerezleri yalnızca onayınızla yüklenir; YouTube videoları siz oynatınca, çerezsiz modda açılır. <a className="ck-l" href="/cerez-politikasi">Çerez Politikası</a></p></div>
            <div className="ck-b"><button type="button" className="btn ck-all">Tümünü Kabul Et</button><button type="button" className="btn ck-nec">Yalnızca Zorunlu</button></div>
          </div>
        </div>
        <div className="srch" hidden>
          <div className="srch-box">
            <input type="text" inputMode="search" placeholder="Ürün ara: VAPOR, havuz robotu, kamera…" aria-label="Ürün ara" />
            <button type="button" className="srch-x" aria-label="Kapat">×</button>
            <div className="srch-res" />
          </div>
        </div>
        <InlineScript code={`window.SITE_PRE="/";window.SEARCH=${js(searchData(cat))};`} />
      </footer>
      <a className="wa-float" href={waLink} {...ext} aria-label="WhatsApp ile yazın"><Chat /><span>WhatsApp</span></a>
    </>
  );
}

export function Trust({ stok = true }) {
  return (
    <ul className="trust">
      {stok && <li><Truck /><span>Hafta içi 14.00&apos;e kadar verilen siparişler aynı gün kargoda</span></li>}
      {stok && <li><Pin /><span>{DISTRICTS}</span></li>}
      <li><Shield /><span>Garanti belgeli · 2 yıl yasal garanti</span></li>
    </ul>
  );
}

export function NotifyForm({ p, color = '' }) {
  return (
    <form className="notify" action="/api/talep" method="post" noValidate>
      <div className="nf-h"><Ic n="bell" size={18} /><b>Stoğa girince haber ver</b></div>
      <p className="nf-p">Telefon numaranızı bırakın; ürün stoğa girdiğinde ya da ön sipariş açıldığında sizi ilk biz arayalım.</p>
      <div className="nf-row">
        <input name="ad" autoComplete="name" aria-label="Adınız Soyadınız" placeholder="Adınız Soyadınız" required maxLength={80} />
        <input name="tel" type="tel" inputMode="tel" autoComplete="tel" aria-label="Cep telefonu" placeholder="05xx xxx xx xx" required maxLength={20} />
      </div>
      <input type="hidden" name="urun" value={p.name} /><input type="hidden" name="renk" value={color} />
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="nf-k"><input type="checkbox" name="kvkk" value="1" required /> <span><a href="/gizlilik#form">Aydınlatma metnini</a> okudum. Ürün stoğa girdiğinde talebim üzerine telefon/WhatsApp ile aranacağımı biliyorum.</span></label>
      <button className="btn" type="submit">Haber Ver</button><p className="nf-msg" role="status" aria-live="polite" />
    </form>
  );
}

/** Renk/paket seçimi + fiyat + stok + satın al / WhatsApp */
export function BuyBlock({ p, cat }) {
  const vs = cat.VARIANTS[p.slug];
  if (vs) {
    const cur = vs.find((v) => v.s) || vs[0];
    const ins = cur.s;
    const nm = p.name.endsWith(cur.n) ? p.name : `${p.name} (${cur.n})`; // "Hagul EZ (Hagul EZ)" tekrarı olmasın
    const qwa = ins ? waBilgi(nm) : waBilgi(nm, WA_STOK);
    return (
      <div className="vbox" data-prod={p.name}>
        <div className="vlab">Renk / paket: <b className="vname">{cur.n}</b></div>
        <div className="vchips" role="group" aria-label="Renk seçimi">
          {vs.map((v) => (
            <button key={v.pmu} type="button" className={`vc${v === cur ? ' on' : ''}${v.s ? '' : ' vx'}`} data-n={v.n} data-u={v.u} data-pmu={v.pmu}
              data-s={v.s ? 1 : 0} data-p={v.p ? tl(v.p) : ''} data-lp={v.lp ? tl(v.lp) : ''} data-q="" aria-pressed={v === cur ? 'true' : 'false'}
              title={v.n + (v.s ? '' : ' — stokta yok')}>
              <i style={{ background: v.c }} /><span>{v.n}</span>
            </button>
          ))}
        </div>
        <div className="vprice">
          <div className="pvr">
            <span className="pv" data-pmu={cur.pmu}>{tl(cur.p)}</span>
          </div>
          <small>sualtiscooter.com fiyatı · <span className="pdate">{cat.priceDate}</span> · KDV dahil</small>
        </div>
        <div className={`stock ${ins ? 'in' : 'out'} vstock`}>● {ins ? 'Stokta' : 'Bu renk şu an stokta yok'}</div><div className="vqty" hidden />
        <p className="oos voos" hidden={ins}>Bu renk şu an stokta yok; başka bir renk seçebilir ya da talep bırakabilirsiniz.</p>
        <Trust />
        <div className="btns">
          <a className="btn vbuy" href={cur.u} {...ext} data-ev="buy_click">{ins ? 'Satın Al' : "sualtiscooter.com'da Gör"}</a>
          <a className="btn btn-wa vwa" href={wa(qwa)} {...ext} data-ev="whatsapp_click">{ins ? "WhatsApp'tan Sor" : "WhatsApp'tan Talep Et"}</a>
        </div>
        <div className="vnotify" hidden={ins}><NotifyForm p={p} color={cur.n} /></div>
        <p className="note">Her renk ve paket seçeneği, sualtiscooter.com&apos;daki kendi ürün sayfasına yönlenir. Fiyat ve stok bilgisi düzenli olarak güncellenir.</p>
      </div>
    );
  }
  const q2 = waBilgi(p.name, WA_STOK);
  return (
    <>
      <div className="oosb">
        <div className="stock out">● Stokta yok</div><p className="oos">{OOS_TXT}</p>
        <div className="btns"><a className="btn btn-wa" href={wa(q2)} {...ext} data-ev="whatsapp_click">WhatsApp&apos;tan Talep Et</a></div>
      </div>
      <Trust stok={false} /><NotifyForm p={p} />
    </>
  );
}

/** YouTube oynatıcı + liste (çerez onayı olmadan YouTube yüklenmez; app.js yönetir) */
export function Player({ vs }) {
  const first = vs[0];
  return (
    <div className="pl">
      <a className="pl-main" href={`https://www.youtube.com/watch?v=${first[0]}`} {...ext} data-yt={first[0]}>
        <div className="vid-th"><img loading="lazy" decoding="async" src={img(`https://i.ytimg.com/vi/${first[0]}/hqdefault.jpg`, 480)} width="480" height="360" alt="" /><span className="play">▶</span></div>
        <div className="pl-cap"><b>{first[1]}</b><span>{first[2]} · {first[3]}</span></div>
      </a>
      <div className="pl-list" aria-label="Video listesi">
        {vs.map(([vid, title, ch, dur], i) => (
          <a key={vid} className={`pl-i${i === 0 ? ' on' : ''}`} href={`https://www.youtube.com/watch?v=${vid}`} {...ext} data-yt={vid}>
            <span className="pl-th"><img loading="lazy" decoding="async" src={img(`https://i.ytimg.com/vi/${vid}/hqdefault.jpg`, 480)} width="480" height="360" alt="" /><em>{dur}</em></span>
            <span className="pl-t"><b>{title}</b><small>{ch}</small></span>
          </a>
        ))}
      </div>
    </div>
  );
}

export function Videos({ p }) {
  const vs = p.videos || [];
  if (!vs.length) return null;
  const nm = short(p).replace('SUBLUE ', '');
  return (
    <>
      <Player vs={vs} />
      <p className="more-yt"><a href={`https://www.youtube.com/results?search_query=${quote('SUBLUE ' + nm)}`} {...ext}>YouTube&apos;da daha fazla {nm} videosu →</a></p>
    </>
  );
}

export function Insta({ p, general }) {
  const posts = [...new Set([...(p.instagram || []), ...general])].slice(0, 4);
  const tag = p.igTag || 'sublue';
  return (
    <>
      <div className="igs">
        {posts.map((u) => {
          const kind = u.includes('/reel/') ? 'Reel' : 'Gönderi';
          const who = (u.match(/instagram\.com\/([^/]+)\/(?:p|reel)\//) || [, IG_HANDLE])[1];
          return (
            <blockquote key={u} className="instagram-media" data-instgrm-permalink={u} data-instgrm-version="14">
              <a href={u} {...ext} className="ig-fb"><IgIcon /><b>@{who}</b><span>Instagram {kind} · görüntülemek için dokunun</span></a>
            </blockquote>
          );
        })}
      </div>
      <p className="more-yt"><a href={INSTAGRAM} {...ext}>@{IG_HANDLE} hesabını takip edin</a> · <a href={`https://www.instagram.com/explore/tags/${tag}/`} {...ext}>#{tag} paylaşımları →</a></p>
    </>
  );
}

export function Modes({ p }) {
  const ms = p.modes;
  if (!ms) return null;
  const mx = Math.max(...ms.map((m) => m[1]));
  return (
    <div className="modes" data-max={mx.toFixed(3)}>
      <h3><Ic n="speed" /> Hız modunu deneyin</h3>
      <div className="m-btns">{ms.map(([l, v], i) => <button key={l} type="button" data-v={v.toFixed(3)} className={i === ms.length - 1 ? 'sel' : undefined}>{l}</button>)}</div>
      <div className="gauge"><i /></div>
      <div className="m-out"><div><b className="m-ms">—</b><span>m/s</span></div><div><b className="m-kmh">—</b><span>km/sa</span></div><div><b className="m-min">—</b><span>1 dakikada (m)</span></div></div>
      <p className="hint">Teorik değerlerdir; akıntı, yük ve kullanım şekline göre değişir.</p>
    </div>
  );
}

export function Share({ p }) {
  const url = `${SITE}/urunler/${p.slug}`;
  return (
    <div className="share">
      <span>Paylaş:</span>
      <a href={`https://wa.me/?text=${quote(p.name + ' — ' + url)}`} {...ext}>WhatsApp</a>
      <a href={`https://www.facebook.com/sharer/sharer.php?u=${quote(url)}`} {...ext}>Facebook</a>
      <a href={`https://twitter.com/intent/tweet?url=${quote(url)}&text=${quote(p.name)}`} {...ext}>X</a>
      <button type="button" className="ig-share" data-url={url} data-title={p.name}>Instagram</button>
      <button type="button" className="copy" data-url={url}>Bağlantıyı kopyala</button>
    </div>
  );
}

export function StickyBar({ p, cat }) {
  let b, sub;
  if (cat.isIn(p)) {
    const cur = cat.VARIANTS[p.slug].find((v) => v.s);
    b = <a className="btn sbuy" href={cur.u} {...ext} data-ev="buy_click">Satın Al</a>;
    sub = <><span className="spv">{tl(cur.p)}</span> · KDV dahil · Stokta</>;
  } else {
    b = <a className="btn btn-wa" href={wa(waBilgi(p.name, WA_STOK))} {...ext} data-ev="whatsapp_click">Talep Et</a>;
    sub = 'Stokta yok · talep için yazın';
  }
  return <div className="sticky-buy"><div><b>{short(p)}</b><span>{sub}</span></div>{b}</div>;
}

export function PriceFrom({ p, cat }) {
  const vs = cat.VARIANTS[p.slug];
  if (!vs) return null;
  let ps = vs.filter((v) => v.s).map((v) => v.p);
  if (!ps.length) ps = vs.map((v) => v.p);
  const lab = vs.some((v) => v.s) ? '' : 'Son satış fiyatı: ';
  return <p className="cprice">{lab}{tl(Math.min(...ps))}{new Set(ps).size > 1 ? "'den başlayan" : ''} <small>KDV dahil</small></p>;
}

export function Card({ p, cat }) {
  const ins = cat.isIn(p);
  return (
    <a className="card" href={`/urunler/${p.slug}`}>
      <div className="card-img"><img loading="lazy" decoding="async" src={img(p.card, 480)} srcSet={srcset(p.card)} sizes="(max-width: 600px) 92vw, (max-width: 1024px) 45vw, 360px" {...olcu(p.card)} alt={p.name} /></div>
      <div className="card-body">
        <span className={`pill${ins ? ' on' : ''}`}>{ins ? 'Stokta' : 'Stokta yok'}</span>
        <h3>{short(p)}</h3><PriceFrom p={p} cat={cat} /><p className="tagl">{p.tagline}</p><p>{p.summary || ''}</p><span className="more">İncele →</span>
      </div>
    </a>
  );
}

/** h: kart başlığının düzeyi; sayfada kartlardan önce h2 yoksa 'h2' verilir (görünüm aynı) */
export function GuideCard({ g, h: H = 'h3' }) {
  return (
    <a className="gcard" href={`/rehber/${g.slug}`} data-gc={g.cat}>
      <div className="gc-img"><img loading="lazy" decoding="async" src={img(g.img, 480)} srcSet={srcset(g.img)} sizes="(max-width: 600px) 92vw, (max-width: 1024px) 45vw, 380px" {...olcu(g.img)} alt="" /></div>
      <div className="gc-b"><span className="gc-c">{GCATN[g.cat]} · {g.mins} dk okuma</span><H>{g.title}</H><p>{g.desc}</p><span className="more">Oku →</span></div>
    </a>
  );
}

const DIL = { en: 'İngilizce', de: 'Almanca', fr: 'Fransızca', es: 'İspanyolca', it: 'İtalyanca', ru: 'Rusça', ar: 'Arapça', nl: 'Felemenkçe', pl: 'Lehçe' };
const Stars = ({ n }) => <span className="ystar" role="img" aria-label={`5 üzerinden ${n}`}>{'★★★★★'.slice(0, n)}<i>{'★★★★★'.slice(n)}</i></span>;

/**
 * Gerçek kullanıcı yorumları (content/yorumlar.json). Her yorum kaynağına bağlantı verir.
 * Not: Başka sitelerden alınan yorumlar için yapılandırılmış veri (AggregateRating) eklenmez; Google kurallarına aykırıdır.
 */
export function Yorumlar({ p }) {
  // Ürün kullanılmadan yazılan yorumlar gösterilmez; ortalama ve sayı yalnız gösterilenlerden hesaplanır.
  const ys = gosterilenYorumlar(p.slug);
  if (!ys.length) return null;
  const ort = ys.reduce((s, y) => s + y.puan, 0) / ys.length;
  return (
    <section className="wrap sec yorumlar" id="yorumlar" aria-labelledby="yorum-h">
      <div className="y-head">
        <h2 id="yorum-h">Kullanıcı yorumları</h2>
        <div className="y-ort"><b>{ort.toFixed(1).replace('.', ',')}</b><Stars n={Math.round(ort)} /><span>{ys.length} yorum · {kaynakOzet(ys)}&apos;dan</span></div>
      </div>
      <div className="y-list">
        {ys.slice(0, 12).map((y, i) => (
          <figure key={i} className="y">
            <div className="y-top"><Stars n={y.puan} /><time dateTime={y.tarih}>{trDate(y.tarih)}</time></div>
            <blockquote>{y.metin}</blockquote>
            {y.ceviri && y.orijinal && <details className="y-or"><summary>Orijinal ({DIL[y.ceviri] || y.ceviri})</summary><p lang={y.ceviri}>{y.orijinal}</p></details>}
            <figcaption><b>{y.ad}</b>{y.ceviri ? ` · ${DIL[y.ceviri] || y.ceviri} dilinden çevrildi` : ''}<span className="y-kay">Kaynak: <a href={y.url} {...ext}>{kaynakAdi(y.kaynak)}</a></span></figcaption>
          </figure>
        ))}
      </div>
      <p className="y-not">Yorumlar, her birinin altında adı ve bağlantısı verilen dış kaynaklarda yayımlanmıştır; yabancı dildeki yorumlar Türkçeye çevrilmiştir (özgün metin &quot;Orijinal&quot; altında), içerikleri değiştirilmemiştir. Yorumlar sublueizmir.com&apos;da yapılan satın alımlara ait değildir ve tarafımızca doğrulanmamıştır; içerikleri yazarlarına aittir.</p>
    </section>
  );
}

export const RecentlyViewed = () => <section className="wrap sec rv-wrap" hidden><h2>Son baktığınız ürünler</h2><div className="rv" /></section>;
export { Fragment, ext };
