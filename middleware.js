// Eski statik site adresleri (…/vapor.html, index.html) yeni temiz adreslere kalıcı (301) yönlenir;
// api/fiyat.php ve api/talep.php eski adresleri yeni API'ye bağlanır.
// (www → sublueizmir.com yönlendirmesi ve HTTPS, ters vekilde yapılır: deploy/Caddyfile, deploy/nginx.conf)
import { NextResponse } from 'next/server';

export function middleware(req) {
  const url = req.nextUrl;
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
