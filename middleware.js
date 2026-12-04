// Eski statik site adresleri (…/vapor.html, index.html) yeni temiz adreslere kalıcı (301) yönlenir;
// api/fiyat.php ve api/talep.php eski adresleri yeni API'ye bağlanır.
// www.sublueizmir.com → sublueizmir.com (tek adres; arama motorları için). HTTPS'e yönlendirmeyi Easypanel yapar.
import { NextResponse } from 'next/server';

export function middleware(req) {
  const url = req.nextUrl;
  const host = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '').split(':')[0].toLowerCase();
  if (host.startsWith('www.')) {
    return NextResponse.redirect(`https://${host.slice(4)}${url.pathname}${url.search}`, 301);
  }
  const p = url.pathname;
  if (p.startsWith('/api/') && p.endsWith('.php')) {
    const u = url.clone(); u.pathname = p.slice(0, -4);
    return NextResponse.rewrite(u);
  }
  if (p.endsWith('.html')) {
    const u = url.clone();
    u.pathname = p.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '').replace(/(.)\/$/, '$1') || '/';
    return NextResponse.redirect(u, 301);
  }
  return NextResponse.next();
}

export const config = { matcher: ['/((?!_next/|assets/|favicon).*)'] };
