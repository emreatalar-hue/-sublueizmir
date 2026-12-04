// API ve yönlendirme testleri: route handler'lar + middleware, Next.js istek akışını taklit eden sunucu üzerinden
import { test, before, after } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { KEY, tmp, feeds, smtpServer } from './yardimci.mjs';
import { bundle, prerender, server } from './onizleme.mjs';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

let feedSrv, smtpSrv, app, BASE, dataDir, H; const mails = [];
before(async () => {
  const { li, m2 } = feeds();
  feedSrv = http.createServer((q, s) => {
    if (q.url.startsWith('/products.json')) { s.writeHead(200, { 'Content-Type': 'application/json' }); return s.end(JSON.stringify({ products: [] })); }
    const b = q.url.includes('local_inventory') ? li : q.url.includes('merchant2') ? m2 : null; s.writeHead(b ? 200 : 404); s.end(b || ''); });
  await new Promise((r) => feedSrv.listen(0, '127.0.0.1', r));
  smtpSrv = smtpServer(mails); await new Promise((r) => smtpSrv.listen(0, '127.0.0.1', r));
  dataDir = tmp();
  Object.assign(process.env, { DATA_DIR: dataDir, SUBLUE_KEY: KEY, NO_PRICE_TIMER: '1', FEED_BASE: `http://127.0.0.1:${feedSrv.address().port}`, STORE_BASE: `http://127.0.0.1:${feedSrv.address().port}`,
    SMTP_HOST: '127.0.0.1', SMTP_PORT: String(smtpSrv.address().port), SMTP_PLAIN: '1', SMTP_USER: 'kullanici', SMTP_PASS: 'sifre' });
  H = await bundle();
  const dir = path.join(tmp(), 'site');
  const pages = await prerender(H, dir);
  app = server(H, pages, dir); await new Promise((r) => app.listen(0, '127.0.0.1', r));
  BASE = 'http://127.0.0.1:' + app.address().port;
});
after(() => { app && app.close(); feedSrv && feedSrv.close(); smtpSrv && smtpSrv.close(); });

const req = (p, o = {}) => fetch(BASE + p, { redirect: 'manual', ...o });
const post = (o, h = {}, p = '/api/talep') => req(p, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', origin: BASE, ...h }, body: new URLSearchParams(o).toString() }).then((r) => r.json());

test('sunucu başlangıç kodu (instrumentation) hata vermeden çalışır', async () => {
  const old = { r: process.env.NEXT_RUNTIME, t: process.env.NO_PRICE_TIMER };
  process.env.NEXT_RUNTIME = 'nodejs'; process.env.NO_PRICE_TIMER = '1';
  try { await H.register(); } finally { process.env.NEXT_RUNTIME = old.r; process.env.NO_PRICE_TIMER = old.t; }
});

test('sayfalar, 404, sağlık, sitemap/robots/manifest', async () => {
  let r = await req('/'); assert.strictEqual(r.status, 200); assert.match(await r.text(), /SUBLUE İzmir — Su Altı Scooter/);
  r = await req('/urunler/vapor'); assert.strictEqual(r.status, 200); assert.match(await r.text(), /<h1>SUBLUE VAPOR<\/h1>/);
  r = await req('/rehber/batarya-ve-bakim'); assert.strictEqual(r.status, 200);
  r = await req('/urunler/olmayan'); assert.strictEqual(r.status, 404); assert.match(await r.text(), /Sayfa bulunamadı/);
  assert.deepStrictEqual(await (await req('/saglik')).json(), { ok: true });
  const sm = await (await req('/sitemap.xml')).text(); assert.strictEqual((sm.match(/<loc>/g) || []).length, H.sitemap().length); assert.ok(H.sitemap().length >= 35); assert.ok(!sm.includes('.html'));
  assert.match(await (await req('/robots.txt')).text(), /Sitemap: https:\/\/sublueizmir\.com\/sitemap\.xml/);
  assert.strictEqual((await (await req('/manifest.webmanifest')).json()).start_url, '/');
});

test('eski .html adresleri 301 ile yeni adrese yönlenir', async () => {
  for (const [from, to] of [['/urunler/vapor.html', '/urunler/vapor'], ['/index.html', '/'], ['/rehber/index.html', '/rehber'], ['/rehber/su-alti-cekim.html', '/rehber/su-alti-cekim'], ['/sss.html?x=1', '/sss?x=1']]) {
    const r = await req(from); assert.strictEqual(r.status, 301, from); assert.strictEqual(new URL(r.headers.get('location')).pathname + new URL(r.headers.get('location')).search, to, from);
  }
});

test('www adresi tek adrese yönlenir', async () => {
  const r = H.middleware(H.wrapRequest(new Request('http://www.sublueizmir.com/urunler/mix?a=1', { headers: { host: 'www.sublueizmir.com' } })));
  assert.strictEqual(r.status, 301); assert.strictEqual(r.headers.get('location'), 'https://sublueizmir.com/urunler/mix?a=1');
  const ok = H.middleware(H.wrapRequest(new Request('http://sublueizmir.com/', { headers: { host: 'sublueizmir.com' } })));
  assert.strictEqual(ok.headers.get('location'), null);
  // birleştirilen rehberlerin eski adresleri yeni yazının ilgili bölümüne gider (.html'li eski adres dahil)
  const YON = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'yonlendirmeler.json'), 'utf8'));
  for (const [eski, yeni] of Object.entries(YON)) {
    for (const yol of [eski, eski + '.html']) {
      const y = H.middleware(H.wrapRequest(new Request('https://sublueizmir.com' + yol, { headers: { host: 'sublueizmir.com' } })));
      assert.strictEqual(y.status, 301, yol);
      assert.strictEqual(new URL(y.headers.get('location')).pathname + new URL(y.headers.get('location')).hash, yeni.replace(/\.html$/, ''), yol);
    }
    const hedef = yeni.split('#')[0].replace('/rehber/', '');
    assert.ok(fs.existsSync(path.join(ROOT, 'content', 'rehber', hedef + '.html')), 'yönlendirme hedefi yok: ' + yeni);
  }
});

test('/api/fiyat: JSON, .php uyumluluğu, yetki, durum raporu, yenile', async () => {
  let r = await req('/api/fiyat.php'); assert.strictEqual(r.status, 200);
  const j = await r.json(); assert.strictEqual(Object.keys(j.items).length, 17); assert.strictEqual(j.items.pmu104.stock, true);
  assert.match(r.headers.get('cache-control'), /max-age=300/);
  assert.strictEqual((await req('/api/fiyat?durum=yanlis')).status, 403);
  assert.strictEqual((await req('/api/fiyat?yenile=yanlis')).status, 403);
  r = await req('/api/fiyat?durum=' + KEY); assert.match(await r.text(), /Ürün sayısı {12}: 17 \/ 17/);
  const before = H.revalidateCalls.length;
  r = await req('/api/fiyat?yenile=' + KEY); assert.strictEqual(r.status, 200);
  assert.strictEqual(H.revalidateCalls.length, before + 1, 'yenile sonrası sayfalar da tazelenmeli');
});

test('/api/talep: stok bildirimi formu (13 senaryo) + CSV + e-posta', async () => {
  assert.strictEqual((await req('/api/talep')).status, 405);
  assert.deepStrictEqual(await post({ ad: 'Emre Test', tel: '0532 171 48 64', urun: 'Vapor', renk: 'Gri', kvkk: '1' }), { ok: true, error: '' });
  assert.strictEqual((await post({ ad: 'Eski Form', tel: '05321714860', urun: 'Mix', kvkk: '1' }, {}, '/api/talep.php')).ok, true, 'eski .php adresi');
  const fd = new FormData(); fd.append('ad', 'Ali Veli'); fd.append('tel', '+905321714864'); fd.append('urun', 'Mix'); fd.append('kvkk', '1');
  assert.strictEqual((await (await req('/api/talep', { method: 'POST', body: fd, headers: { origin: BASE } })).json()).ok, true, 'multipart');
  assert.match((await post({ ad: 'Ali', tel: '12345', kvkk: '1' })).error, /telefon/);
  assert.match((await post({ ad: 'Ali', tel: '05321714864' })).error, /aydınlatma/);
  assert.match((await post({ ad: '', tel: '05321714864', kvkk: '1' })).error, /ad/);
  assert.strictEqual((await post({ ad: 'Bot', tel: '05321714864', kvkk: '1', website: 'spam' })).ok, true);
  assert.match((await post({ ad: 'X Y', tel: '05321714864', kvkk: '1' }, { origin: 'https://kotu-site.com' })).error, /kaynak/);
  assert.match((await post({ ad: '=HYPERLINK(1)', tel: '05321714867', kvkk: '1' }, { origin: BASE + '.kotu.net' })).error, /kaynak/, 'alt alan adı taklidi');
  assert.strictEqual((await post({ ad: '<script>x</script>Ayşe', tel: '05321714865', kvkk: '1' })).ok, true);
  const big = await req('/api/talep', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', origin: BASE }, body: 'ad=' + 'a'.repeat(20000) });
  assert.strictEqual(big.status, 413);
  for (let i = 0; i < 4; i++) await post({ ad: 'Hız Test', tel: '05321714866', kvkk: '1' }, { 'x-forwarded-for': '9.9.9.9' });
  assert.match((await post({ ad: 'Hız Test', tel: '05321714866', kvkk: '1' }, { 'x-forwarded-for': '1.2.3.4' })).error, /Çok fazla/, 'sahte X-Forwarded-For sınırı aşamamalı');
  const csv = fs.readFileSync(path.join(dataDir, 'talepler.csv'), 'utf8');
  assert.ok(csv.startsWith('﻿Tarih;Ad Soyad;Telefon;Ürün;Renk;Onay'));
  assert.match(csv, /"Emre Test";05321714864;Vapor;Gri;"Aydınlatma okundu \(v2026-12\)"/);
  assert.match(csv, /xAyşe/); assert.ok(!/Bot/.test(csv)); assert.ok(!/<script>/.test(csv));
  await new Promise((r) => setTimeout(r, 300));
  assert.ok(mails.some((m) => /Telefon: 05321714864/.test(m) && /wa\.me\/905321714864/.test(m)), 'e-posta SMTP ile gitmeli');
});

test('/api/gorsel: yetki, rapor, hemen kontrol', async () => {
  assert.strictEqual((await req('/api/gorsel?durum=yanlis')).status, 403);
  assert.strictEqual((await req('/api/gorsel?kontrol=yanlis')).status, 403);
  assert.match(await (await req('/api/gorsel?durum=' + KEY)).text(), /henüz yapılmadı/);
  const r = await req('/api/gorsel?kontrol=' + KEY);
  assert.strictEqual(r.status, 200);
  assert.match(await r.text(), /Kontrol edilen adres : \d+/);
});
