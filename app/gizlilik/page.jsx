import { legal } from '@/lib/site';
import { liveCatalog } from '@/lib/sunucu';
import { meta } from '@/lib/meta';
import { Shell, emailHtml } from '@/components/parcalar';

export const revalidate = 600;
export const metadata = meta('gizlilik.html', '/gizlilik', 'Gizlilik ve Çerezler | SUBLUE İzmir', 'sublueizmir.com gizlilik ve çerez bilgilendirmesi.');

export default function Gizlilik() {
  // metin: content/yasal/gizlilik.html ({{unvan}}, {{adres}}, {{eposta}}, {{tel}} yer tutucularıyla)
  return <Shell cat={liveCatalog()}><div className="legal-doc" dangerouslySetInnerHTML={{ __html: legal('gizlilik.html', emailHtml()) }} /></Shell>;
}
