import { GUIDES, GCATS, wa } from '@/lib/site';
import { liveCatalog } from '@/lib/sunucu';
import { meta } from '@/lib/meta';
import { thousands } from '@/lib/util';
import { Shell, GuideCard, ext } from '@/components/parcalar';

export const revalidate = 600;
export const metadata = meta('rehber/index.html', '/rehber', 'Rehber & Bilgi Merkezi | SUBLUE İzmir',
  'Su altı scooter seçimi, güvenli kullanım, batarya bakımı, uçakla seyahat, su altı çekim ve havuz robotu rehberleri.');

export default function RehberIndex() {
  const tot = GUIDES.reduce((s, x) => s + x.words, 0);
  return (
    <Shell cat={liveCatalog()}>
      <section className="ghero gidx" style={{ backgroundImage: `url('${GUIDES[0].img}')` }}>
        <div className="wrap">
          <nav className="bc"><a href="/">Ana Sayfa</a> › <span>Rehber</span></nav>
          <h1>Rehber &amp; Bilgi Merkezi</h1>
          <p>Su altı scooter&apos;larını ve SUBLUE&apos;yu tanımak, doğru modeli seçmek, güvenle kullanmak ve yıllarca sorunsuz kullanmak için hazırladığımız {GUIDES.length} kapsamlı rehber. Toplam {thousands(tot)} kelime, sade Türkçe.</p>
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
        <div className="wa-mod"><div><h2>Aradığınız cevabı bulamadınız mı?</h2><p>Hafta içi 09.00–17.00 arası WhatsApp&apos;tan sorularınızı yanıtlıyoruz.</p></div>
          <a className="btn btn-wa" href={wa('Merhaba, SUBLUE ürünleri hakkında bir sorum var.')} {...ext}>WhatsApp&apos;tan Sorun</a></div>
      </section>
    </Shell>
  );
}
