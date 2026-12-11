// Eski statik site adresleri (…/vapor.html, index.html) yeni temiz adreslere kalıcı (301) yönlenir;
// api/fiyat.php ve api/talep.php eski adresleri yeni API'ye bağlanır.
// www.sublueizmir.com → sublueizmir.com (tek adres; arama motorları için). HTTPS'e yönlendirmeyi Easypanel yapar.
import { NextResponse } from 'next/server';
// Birleştirilen/kaldırılan rehber yazılarının eski adresleri → yeni yazı ve bölüm (content/yonlendirmeler.json)
import YON from './content/yonlendirmeler.json';

// Next.js 16: eski adıyla middleware.js → proxy.js (Node.js çalışma ortamında çalışır; davranış aynı)
export function proxy(req) {
  const url = req.nextUrl;
  // Yalnızca Host başlığı (istemcinin değiştirebildiği X-Forwarded-Host değil) ve sabit hedef: açık yönlendirme olmaz
  const host = (req.headers.get('host') || '').split(':')[0].toLowerCase();
  const p = url.pathname;
  const clean = (x) => x.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '').replace(/(.)\/$/, '$1') || '/';
  if (host === 'www.sublueizmir.com') {
    // www + .html tek adımda temiz adrese (iki ayrı 301 yerine)
    // www + eski adres → tek adımda son hedefe (zincirleme yönlendirme yok)
    const cp = p.endsWith('.html') ? clean(p) : p;
    const hedef = YON[cp] || YON[clean(p)];
    if (hedef) { const [yp, yh] = hedef.split('#'); return NextResponse.redirect(`https://sublueizmir.com${yp}${url.search}${yh ? '#' + yh : ''}`, 301); }
    return NextResponse.redirect(`https://sublueizmir.com${cp}${url.search}`, 301);
  }
  // canlı alan adında yönlendirme hedefi her zaman https (Traefik arkasında istek http görünebilir; ek bir adım olmasın)
  const ORIGIN = host === 'sublueizmir.com' ? 'https://sublueizmir.com' : url.origin;
  const yeni = YON[clean(p)];
  if (yeni) { const [yp, yh] = yeni.split('#'); return NextResponse.redirect(`${ORIGIN}${yp}${url.search}${yh ? '#' + yh : ''}`, 301); }
  if (p.startsWith('/api/') && p.endsWith('.php')) {
    const u = url.clone(); u.pathname = p.slice(0, -4);
    return NextResponse.rewrite(u);
  }
  if (p.endsWith('.html')) return NextResponse.redirect(`${ORIGIN}${clean(p)}${url.search}`, 301);
  if (p === '/favicon.ico') return NextResponse.rewrite(new URL('/assets/favicon.svg', req.url));
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/|assets/|img/).*)'] };
