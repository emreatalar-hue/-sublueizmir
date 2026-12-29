import { AKS, OOS_TXT, wa, img, konumLd } from '@/lib/site';
import { liveCatalog } from '@/lib/sunucu';
import { meta } from '@/lib/meta';
import { tl } from '@/lib/util';
import { Shell, JsonLd, ext } from '@/components/parcalar';
import { Truck } from '@/components/ikonlar';

export const revalidate = 600;
export const metadata = meta('aksesuarlar.html', '/aksesuarlar', 'Aksesuarlar | SUBLUE İzmir',
  'SUBLUE VAPOR, Navbow, Mix ve MixPro için bataryalar, hızlı şarj cihazları, sırt çantaları ve çekim aksesuarları.');

export default function Aksesuarlar() {
  const cat = liveCatalog();
  return (
    <Shell cat={cat}>
      <nav className="wrap crumbs" aria-label="Konum"><a href="/">Ana Sayfa</a> › Aksesuarlar</nav>
      <section className="wrap sec">
        <h1>Aksesuarlar</h1><p className="lead">Yedek bataryalar, şarj cihazları, sırt çantaları ve çekim aksesuarları.</p>
        <div className="accs">
          {AKS.accessories.map((a) => {
            const pm = a.url ? a.url.split('-').pop() : '';
            return (
              <div key={a.title} className="acc">
                <img loading="lazy" src={img(a.img, 600)} alt={a.title} /><h3>{a.title}</h3>
                {pm in cat.accPrice && <p className="acc-price"><span data-acc-pmu={pm}>{tl(cat.accPrice[pm])}</span> <small>KDV dahil</small></p>}
                <p>{a.desc}</p>
                {/* stok yalnızca mağaza beslemesinde takip edilen aksesuarda gösterilir; takip edilmeyende stok iddiası yok */}
                {a.url && cat.accStock[pm] === true ? (
                  <><div className="stock in">● Stokta</div><p className="dl-s"><Truck /> Hafta içi 14.00&apos;e kadar verilen siparişler aynı gün kargoda</p><a className="btn sm" href={a.url} {...ext}>Satın Al</a></>
                ) : a.url && cat.accStock[pm] === false ? (
                  <><div className="stock out">● Stokta yok</div><p className="dl-s">{OOS_TXT}</p><a className="btn sm btn-wa" href={wa('Merhaba, ' + a.title + ' için talepte bulunmak istiyorum.')} {...ext}>Talep Et</a></>
                ) : (
                  <><p className="dl-s">Stok ve fiyat bilgisi için bize yazın.</p><div className="btns">{a.url && <a className="btn sm btn-alt" href={a.url} {...ext}>Mağazada Gör</a>}<a className="btn sm btn-wa" href={wa('Merhaba, ' + a.title + ' için stok ve fiyat bilgisi almak istiyorum.')} {...ext}>WhatsApp&apos;tan Sor</a></div></>
                )}
              </div>
            );
          })}
        </div>
      </section>
      <JsonLd data={konumLd([['Ana Sayfa', '/'], ['Aksesuarlar', '/aksesuarlar']])} />
    </Shell>
  );
}
