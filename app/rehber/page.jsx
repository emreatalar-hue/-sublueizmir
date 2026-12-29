import { GUIDES, GCATS, wa, img, konumLd } from '@/lib/site';
import { liveCatalog } from '@/lib/sunucu';
import { meta } from '@/lib/meta';
import { Shell, GuideCard, JsonLd, ext } from '@/components/parcalar';

export const revalidate = 600;
export const metadata = meta('rehber/index.html', '/rehber', 'Rehber & Bilgi Merkezi | SUBLUE İzmir',
  'Su altı scooter seçimi, güvenli kullanım, batarya bakımı, uçakla seyahat, su altı çekim ve havuz robotu rehberleri.');

export default function RehberIndex() {
  return (
    <Shell cat={liveCatalog()}>
      <section className="ghero gidx" style={{ backgroundImage: `url('${img(GUIDES[0].img, 1600)}')` }}>
        <div className="wrap">
          <nav className="bc"><a href="/">Ana Sayfa</a> › <span>Rehber</span></nav>
          <h1>Rehber &amp; Bilgi Merkezi</h1>
          <p>Model seçimi, güvenli kullanım, batarya bakımı, seyahat, su altı çekimi ve havuz robotları üzerine {GUIDES.length} yazı.</p>
        </div>
      </section>
      <section className="wrap sec">
        <div className="gfilter">
          <input className="gsearch" type="text" placeholder="Rehberlerde ara: batarya, uçak, çocuk, çekim…" aria-label="Rehberlerde ara" />
          <div className="gchips">
            <button className="gch on" data-c="">Tümü</button>
            {GCATS.filter(([k]) => GUIDES.some((x) => x.cat === k)).map(([k, n]) => <button key={k} className="gch" data-c={k}>{n}</button>)}
          </div>
        </div>
        <div className="gcards gall">{GUIDES.map((x) => <GuideCard key={x.slug} g={x} />)}</div>
        <p className="gnone" hidden>Aramanızla eşleşen yazı bulunamadı.</p>
      </section>
      <section className="wrap sec">
        <div className="svc wa-mod"><div><h2>Aradığınız cevabı bulamadınız mı?</h2><p>Hafta içi 10.00–17.00 arası WhatsApp&apos;tan sorularınızı yanıtlıyoruz.</p></div>
          <a className="btn btn-wa" href={wa('Merhaba, SUBLUE ürünleri hakkında bir sorum var.')} {...ext}>WhatsApp&apos;tan Sorun</a></div>
      </section>
      <JsonLd data={konumLd([['Ana Sayfa', '/'], ['Rehber', '/rehber']])} />
    </Shell>
  );
}
