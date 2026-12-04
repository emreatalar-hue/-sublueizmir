// Eski statik site adresleri (…/vapor.html, index.html) yeni temiz adreslere kalıcı (301) yönlenir;
// api/fiyat.php ve api/talep.php eski adresleri yeni API'ye bağlanır.
// www.sublueizmir.com → sublueizmir.com (tek adres; arama motorları için). HTTPS'e yönlendirmeyi Easypanel yapar.
import { NextResponse } from 'next/server';
// Birleştirilen/kaldırılan rehber yazılarının eski adresleri → yeni yazı ve bölüm (content/yonlendirmeler.json)
import YON from './content/yonlendirmeler.json';

export function middleware(req) {
  const url = req.nextUrl;
  // Yalnızca Host başlığı (istemcinin değiştirebildiği X-Forwarded-Host değil) ve sabit hedef: açık yönlendirme olmaz
  const host = (req.headers.get('host') || '').split(':')[0].toLowerCase();
  const p = url.pathname;
  const clean = (x) => x.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '').replace(/(.)\/$/, '$1') || '/';
  if (host === 'www.sublueizmir.com') {
    // www + .html tek adımda temiz adrese (iki ayrı 301 yerine)
    return NextResponse.redirect(`https://sublueizmir.com${p.endsWith('.html') ? clean(p) : p}${url.search}`, 301);
  }
  const yeni = YON[clean(p)];
  if (yeni) { const u = url.clone(); const [yp, yh] = yeni.split('#'); u.pathname = yp; u.search = ''; u.hash = yh ? '#' + yh : ''; return NextResponse.redirect(u, 301); }
  if (p.startsWith('/api/') && p.endsWith('.php')) {
    const u = url.clone(); u.pathname = p.slice(0, -4);
    return NextResponse.rewrite(u);
  }
  if (p.endsWith('.html')) {
    const u = url.clone();
    u.pathname = clean(p);
    return NextResponse.redirect(u, 301);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/|assets/|img/|favicon).*)'] };
