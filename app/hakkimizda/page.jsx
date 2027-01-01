// Hakkımızda: yalnız doğrulanabilir şirket bilgileri. Unvan, adres, telefon ve saatler content/site.json'dan gelir; elle yazılmaz.
import { CONTACT, INSTAGRAM, IG_HANDLE, MAPQ, ORG, ORG_ID, SERVIS, SITE, SS, wa, konumLd, waBilgi } from '@/lib/site';
import { liveCatalog } from '@/lib/sunucu';
import { meta } from '@/lib/meta';
import { Shell, Email, JsonLd, ext } from '@/components/parcalar';

export const revalidate = 600;
const BASLIK = 'Hakkımızda: Batı Teknoloji | SUBLUE İzmir';
const ACIKLAMA = "SUBLUE İzmir'i, Sublue Türkiye dağıtıcısı Erke Marine'in İzmir bayisi Batı Teknoloji işletir. Satış, servis, adres ve çalışma saatleri bu sayfada.";
export const metadata = meta('hakkimizda.html', '/hakkimizda', BASLIK, ACIKLAMA);

export default function Hakkimizda() {
  const cat = liveCatalog();
  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${MAPQ}`;
  const waLink = wa(waBilgi('SUBLUE ürünleri'));
  return (
    <Shell cat={cat}>
      <nav className="wrap crumbs" aria-label="Konum"><a href="/">Ana Sayfa</a> › Hakkımızda</nav>
      <section className="wrap sec narrow kintro">
        <h1>Hakkımızda</h1>
        <div className="kbody">
          <p>sublueizmir.com, SUBLUE su altı scooter&apos;larını, su geçirmez telefon kılıflarını ve kablosuz havuz robotlarını Türkçe anlatan bir ürün sitesidir. Siteyi {CONTACT.unvan} işletir. Şirketimiz, Sublue Türkiye dağıtıcısı Erke Marine&apos;in İzmir bayisidir.</p>
        </div>
        <h2>Bu sitede ne bulursunuz?</h2>
        <div className="kbody">
          <ul>
            <li><a href="/su-alti-scooter">Su altı scooter&apos;ları</a>, <a href="/su-alti-goruntuleme">telefon kılıfları</a> ve <a href="/havuz-robotu">havuz robotları</a> için Türkçe teknik bilgiler; <a href="/aksesuarlar">aksesuarlar</a>.</li>
            <li>Modelleri yan yana gösteren <a href="/karsilastirma">karşılaştırma tablosu</a>.</li>
            <li>Seçim, güvenli kullanım, bakım ve seyahat üzerine <a href="/rehber">rehber yazıları</a> ve <a href="/sss">sıkça sorulan sorular</a>.</li>
          </ul>
          <p>Teknik değerler üretici verileridir. Fiyat ve stok bilgisi sualtiscooter.com&apos;dan otomatik gelir.</p>
        </div>
        <h2>Satış nasıl yapılır?</h2>
        <div className="kbody">
          <p>Bu sitede sepet, üyelik ve ödeme alanı yoktur. &quot;Satın Al&quot; düğmesi sizi şirketimizin <a href={SS} {...ext}>sualtiscooter.com</a> mağazasındaki ilgili ürüne götürür; sipariş, ödeme ve fatura orada tamamlanır. Ürünler faturalı ve garanti belgelidir; 2 yıl yasal garanti vardır.</p>
          <p>Stoktaki ürünlerde hafta içi 14.00&apos;e kadar verilen siparişler aynı gün kargoya verilir; Bornova, Bayraklı, Karşıyaka, Çiğli, Konak ve Buca&apos;ya aynı gün teslim edilir.</p>
        </div>
        <h2>Servis kimde?</h2>
        <div className="kbody">
          <p>Bakım, onarım, yedek parça ve garanti işlemleri Erke Marine üzerinden yürür. <a href={SERVIS} {...ext}>Erke Marine iletişim sayfasından</a> servise ulaşabilirsiniz. Nereden başlayacağınızdan emin değilseniz önce bize yazın.</p>
        </div>
        <h2>Şirket ve iletişim bilgileri</h2>
        <div className="kbody">
          <ul>
            <li><b>Unvan:</b> {CONTACT.unvan}</li>
            <li><b>Vergi dairesi ve VKN:</b> {CONTACT.vergi_dairesi}, {CONTACT.vkn}</li>
            {CONTACT.mersis ? <li><b>MERSİS:</b> {CONTACT.mersis}</li> : null}
            {CONTACT.etbis ? <li><b>ETBİS:</b> Şirketimiz Elektronik Ticaret Bilgi Sistemi&apos;ne (ETBİS) kayıtlıdır.</li> : null}
            <li><b>Adres:</b> {CONTACT.adres} (<a href={mapsLink} {...ext}>haritada aç</a>)</li>
            <li><b>Telefon:</b> <a href={`tel:${CONTACT.tel_href}`}>{CONTACT.tel}</a></li>
            <li><b>WhatsApp:</b> <a href={waLink} {...ext}>{CONTACT.gsm}</a></li>
            <li><b>E-posta:</b> <Email /></li>
            <li><b>Çalışma saatleri:</b> {CONTACT.saat}</li>
            <li><b>Instagram:</b> <a href={INSTAGRAM} {...ext}>@{IG_HANDLE}</a> (Sublue Türkiye)</li>
          </ul>
          <p>Ürünleri Bayraklı&apos;daki adresimizde randevuyla görebilirsiniz. Randevu için WhatsApp&apos;tan yazın.</p>
        </div>
        <div className="btns"><a className="btn btn-wa" href={waLink} {...ext}>WhatsApp&apos;tan Yazın</a><a className="btn btn-alt" href="/iletisim">İletişim</a></div>
      </section>
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'AboutPage', name: 'Hakkımızda', description: ACIKLAMA, url: `${SITE}/hakkimizda`, inLanguage: 'tr-TR', mainEntity: { '@id': ORG_ID } }} />
      <JsonLd data={ORG} />
      <JsonLd data={konumLd([['Ana Sayfa', '/'], ['Hakkımızda', '/hakkimizda']])} />
    </Shell>
  );
}
