// İçerik denetimi: otomatik görevlerin (ve insanların) content/ klasörüne eklediği her şey yayından ÖNCE buradan geçer.
// Bir kural bozulursa test düşer, GitHub Actions yayını durdurur ve site eski hâliyle çalışmaya devam eder.
// Kurallar OTOMASYON.md ile aynıdır.
import { test } from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './yardimci.mjs';
import { kisaBaslik, TITLE_MAX, DESC_MAX } from '../lib/meta.js';

const C = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'content', f), 'utf8'));
const URUN = C('urunler.json');
const SLUGS = new Set(URUN.products.map((p) => p.slug));
const SIRA = C('rehber/_sira.json');
const SEO = C('seo.json').pages;
const CATS = new Set(SIRA.categories.map((c) => c.key));
const YT = new Set(URUN.products.flatMap((p) => (p.videos || []).map((v) => v[0])));
const today = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); // İstanbul
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const validDate = (d) => ISO.test(d) && !Number.isNaN(Date.parse(d)) && d >= '2020-01-01' && d <= today;
const IMG_HOSTS = ['cdn.shopify.com', 'sublue.fr', 'www.sublue.fr', 'www.sublue.cn', 'sublue.cn', 'www.sublue.com', 'sublue-statics.oss-us-west-1.aliyuncs.com'];
const imgOk = (u) => (u.startsWith('https://') ? IMG_HOSTS.includes(new URL(u).host) : /^[\w.%()-]+\.(jpe?g|png|webp)$/i.test(u));
const IG = /^https:\/\/www\.instagram\.com\/(sublueturkey|sublue\.global)\/(p|reel)\/[A-Za-z0-9_-]{5,}\/$/;
const BAD = [/lorem ipsum/i, /\bTODO\b/, /yapay zek[aâ] olarak/i, /as an ai/i, /\{\{|\}\}/, /\[(?:ürün|link|kaynak|isim)[^\]]*\]/i, /undefined|NaN/];
// 2 Aralık 2026'ya kadar yazılmış ilk 22 yazı; bunlardan sonra eklenen her yazı "yeni" kuralına tabidir (tarih zorunlu, ≥700 kelime)
const ILK = new Set(['sublue-kimdir', 'su-alti-scooter-nedir', 'model-secim-rehberi', 'guvenli-kullanim', 'cocuklar-ve-aile', 'batarya-ve-bakim', 'ucakla-seyahat', 'su-alti-cekim',
  'izmir-ve-ege-kullanim', 'dalis-teknikleri', 'havuz-robotu-rehberi', 'garanti-ve-servis', 'ilk-gun-adim-adim', 'yuzerlik-ve-trim', 'teknede-scooter', 'fiyat-ve-butce-rehberi',
  'ege-su-alti-canlilari', 'snorkel-ekipmani', 'serbest-dalis-ve-scooter', 'havuz-bakimi-101', 'efsaneler-ve-gercekler', 'scooter-sozlugu']);
const words = (h) => h.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;

test('rehber yazıları: dosyalar ve sıra listesi birebir', () => {
  const files = fs.readdirSync(path.join(ROOT, 'content', 'rehber')).filter((f) => f.endsWith('.html')).map((f) => f.slice(0, -5)).sort();
  assert.deepStrictEqual([...SIRA.order].sort(), files, 'content/rehber/_sira.json "order" listesi ile .html dosyaları aynı olmalı');
  assert.strictEqual(new Set(SIRA.order).size, SIRA.order.length, 'tekrarlanan slug');
});

test('rehber yazıları: ön bilgi, uzunluk, güvenlik, kalite', () => {
  const errs = []; const titles = new Set();
  for (const slug of SIRA.order) {
    const raw = fs.readFileSync(path.join(ROOT, 'content', 'rehber', slug + '.html'), 'utf8');
    const e = (m) => errs.push(`${slug}: ${m}`);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) e('slug yalnızca küçük harf, rakam ve tire içermeli');
    const m = raw.match(/^<!--\n([\s\S]*?)\n-->/);
    if (!m) { e('ön bilgi (<!-- {json} -->) yok'); continue; }
    let g; try { g = JSON.parse(m[1]); } catch { e('ön bilgi JSON hatalı'); continue; }
    const body = raw.slice(m[0].length);
    if (typeof g.title !== 'string' || g.title.length < 20 || g.title.length > 95) e('title 20–95 karakter olmalı');
    const s = SEO[`rehber/${slug}.html`] || {}; // arama başlığı/açıklaması: seo.json kaydı, yoksa yazının kendi alanları
    const bas = kisaBaslik(s.title || `${g.title} | SUBLUE İzmir Rehber`); const acik = s.desc || g.desc || '';
    if (bas.length > TITLE_MAX) e(`arama başlığı ${bas.length} karakter; en çok ${TITLE_MAX}: title'ı kısaltın ya da seo.json'a kısa başlık ekleyin`);
    if (acik.length > DESC_MAX) e(`arama açıklaması ${acik.length} karakter; en çok ${DESC_MAX}: desc'i kısaltın ya da seo.json'a açıklama ekleyin`);
    if (titles.has(g.title)) e('aynı başlıkta başka yazı var'); titles.add(g.title);
    if (typeof g.desc !== 'string' || g.desc.length < 80 || g.desc.length > 220) e('desc 80–220 karakter olmalı');
    if (!CATS.has(g.cat)) e('cat geçersiz: ' + g.cat);
    if (!Number.isInteger(g.mins) || g.mins < 3 || g.mins > 30) e('mins 3–30 tam sayı olmalı');
    if (typeof g.img !== 'string' || !g.img.startsWith('https://') || !imgOk(g.img)) e('img izinli bir kaynaktan https adres olmalı');
    if (!Array.isArray(g.related) || g.related.some((r) => !SLUGS.has(r))) e('related içinde olmayan ürün var');
    if (g.videos && (!Array.isArray(g.videos) || g.videos.some((v) => !YT.has(v)))) e('videos: önce videoyu ilgili ürünün "videos" listesine ekleyin');
    if (g.date !== undefined && !validDate(g.date)) e('date YYYY-AA-GG ve bugünden ileri olmamalı');
    if (g.updated !== undefined && !validDate(g.updated)) e('updated tarihi geçersiz');
    const n = words(body); const yeni = !ILK.has(slug);
    if (yeni && !g.date) e('yeni yazıda "date" (yayın tarihi) zorunlu');
    if (n < (yeni ? 700 : 250)) e(`çok kısa (${n} kelime; en az ${yeni ? 700 : 250})`);
    if ((body.match(/<h2>/g) || []).length < 3) e('en az 3 ara başlık (<h2>) olmalı');
    if (/<(script|iframe|style|object|embed|form|input|link|meta)\b/i.test(body)) e('izin verilmeyen etiket (script/iframe/style/form…)');
    if (/\son[a-z]+\s*=/i.test(body) || /javascript:/i.test(body)) e('olay özniteliği veya javascript: bağlantısı');
    if (/<h1[\s>]/i.test(body)) e('gövdede <h1> olmamalı (başlık otomatik)');
    if (g.date >= '2027-01-01') { // OTOMASYON.md "Yazının biçimi": 2027'den itibaren yazılan yazılarda zorunlu
      const k = body.match(/<div class="tip"><b>Kısa cevap:<\/b>([\s\S]*?)<\/div>/);
      if (!k) e('başta "Kısa cevap" kutusu yok'); else if (words(k[1]) < 40 || words(k[1]) > 60) e(`Kısa cevap ${words(k[1])} kelime; 40–60 olmalı`);
      const kay = body.split('<h2>Kaynaklar</h2>')[1];
      if (!kay || !/<a href="https:\/\//.test(kay) || /<h2>/.test(kay)) e('en sonda bağlantılı "Kaynaklar" bölümü yok');
    }
    for (const re of BAD) if (re.test(body) || re.test(g.title) || re.test(g.desc)) e('yer tutucu/kalitesiz ifade: ' + re);
    for (const h of body.matchAll(/href="([^"]+)"/g)) if (!/^(https:\/\/|\.\.\/|[a-z0-9-]+\.html|#)/.test(h[1])) e('bağlantı biçimi: ' + h[1]);
    const opens = (body.match(/<(p|ul|ol|li|h2|h3|div|table|tr|td|th|blockquote|strong|em|b|i|a)\b/g) || []).length;
    const closes = (body.match(/<\/(p|ul|ol|li|h2|h3|div|table|tr|td|th|blockquote|strong|em|b|i|a)>/g) || []).length;
    if (opens !== closes) e(`etiketler dengesiz (${opens} açılış / ${closes} kapanış)`);
  }
  assert.deepStrictEqual(errs, []);
});

test('ürünler: fotoğraf, YouTube ve Instagram kayıtları', () => {
  const errs = [];
  for (const p of URUN.products) {
    const e = (m) => errs.push(`${p.slug}: ${m}`);
    if (!Array.isArray(p.imgs) || p.imgs.length < 1 || p.imgs.length > 16) e('imgs 1–16 görsel olmalı');
    for (const u of [...p.imgs, p.card, ...(p.hero ? [p.hero] : [])]) if (!imgOk(u)) e('izinsiz görsel kaynağı/biçimi: ' + u);
    if (new Set(p.imgs).size !== p.imgs.length) e('tekrarlanan görsel');
    const vs = p.videos || [];
    for (const v of vs) {
      if (!Array.isArray(v) || v.length !== 4 || !/^[A-Za-z0-9_-]{11}$/.test(v[0]) || !v[1] || !v[2] || !/^\d{1,2}(:\d{2}){1,2}$/.test(v[3])) e('video biçimi [id, başlık, kanal, süre]: ' + JSON.stringify(v));
    }
    if (new Set(vs.map((v) => v[0])).size !== vs.length) e('tekrarlanan video');
    if (vs.length > 20) e('en fazla 20 video');
    const ig = p.instagram || [];
    for (const u of ig) if (!IG.test(u)) e('Instagram adresi biçimi/hesabı: ' + u);
    if (new Set(ig).size !== ig.length || ig.length > 8) e('Instagram: tekrar yok, en fazla 8');
  }
  for (const u of URUN.instagramGeneral || []) if (!IG.test(u)) errs.push('instagramGeneral: ' + u);
  assert.deepStrictEqual(errs, []);
});

test('kullanıcı yorumları: yalnızca kaynağı belli gerçek yorumlar', () => {
  const Y = C('yorumlar.json').yorumlar || {};
  const KAYNAK = { 'sualtiscooter.com': ['sualtiscooter.com', 'www.sualtiscooter.com'], 'store.sublue.com': ['store.sublue.com'], 'Google': ['www.google.com', 'maps.google.com', 'g.co', 'maps.app.goo.gl', 'goo.gl'], 'Trendyol': ['www.trendyol.com'], 'Hepsiburada': ['www.hepsiburada.com'], 'Amazon': ['www.amazon.com.tr', 'www.amazon.com', 'www.amazon.de'], 'YouTube': ['www.youtube.com', 'youtu.be'], 'Instagram': ['www.instagram.com'] };
  const errs = []; const seen = new Set();
  for (const [slug, list] of Object.entries(Y)) {
    if (!SLUGS.has(slug)) { errs.push('olmayan ürün: ' + slug); continue; }
    if (!Array.isArray(list)) { errs.push(slug + ': liste olmalı'); continue; }
    list.forEach((y, i) => {
      const e = (m) => errs.push(`${slug}#${i}: ${m}`);
      if (typeof y.ad !== 'string' || y.ad.length < 2 || y.ad.length > 40) e('ad 2–40 karakter');
      if (!Number.isInteger(y.puan) || y.puan < 1 || y.puan > 5) e('puan 1–5 tam sayı');
      if (typeof y.metin !== 'string' || y.metin.length < 15 || y.metin.length > 1500) e('metin 15–1500 karakter');
      if (/<|>/.test(y.metin || '') || /<|>/.test(y.ad || '')) e('HTML içeremez');
      if (!validDate(y.tarih || '')) e('tarih YYYY-AA-GG, gelecekte olamaz');
      const hosts = KAYNAK[y.kaynak];
      if (!hosts) e('kaynak izinli listede değil: ' + y.kaynak);
      let h = ''; try { h = new URL(y.url).host; } catch { e('url geçersiz'); }
      if (hosts && h && (!y.url.startsWith('https://') || !hosts.includes(h))) e('url, kaynak sitesine ait olmalı: ' + y.url);
      if (y.kullanilmadan !== undefined && typeof y.kullanilmadan !== 'boolean') e('kullanilmadan alanı true/false olmalı');
      if (y.ceviri !== undefined && (!/^[a-z]{2}$/.test(y.ceviri) || typeof y.orijinal !== 'string' || y.orijinal.length < 15)) e('çeviri yorumda dil kodu ve orijinal metin zorunlu');
      const key = (y.metin || '').toLowerCase().replace(/\s+/g, ' ').trim();
      if (seen.has(key)) e('aynı yorum iki kez'); seen.add(key);
    });
  }
  assert.deepStrictEqual(errs, []);
});

test('dış kaynaktan yeni yorum eklenmez; mevcut yorumlar değiştirilmez', async () => {
  // Emre'nin kararı (2026-12-28): dış kaynaktan yeni yorum eklenmez; 28.12.2026'daki 73 yorum (68 görünür,
  // 5 "kullanilmadan") kalır ve değiştirilmez. Her yorumun parmak izi aşağıdaki listede olmalıdır;
  // listede olmayan (yeni ya da değiştirilmiş) yorum testi düşürür. Çıkarma yalnız Emre'nin kararıyla (içerik silme).
  const { createHash } = await import('node:crypto');
  const Y = C('yorumlar.json').yorumlar || {};
  const IZ = new Set([
    'c471192c7472c47c', '1b8481d845ccaf32', 'd427562b06624e60', '22ce8042587e8281', '3682d8d3eb3d66f0', '2863e2273db81d9d',
    '08ea88c9163f5f6c', 'a378fb9828bccb65', 'a3845b0d7b5c9bd8', '0854393097cbe91b', '1f768c79c12e249e', 'f3fe2273df27215f',
    'b0bbc4d95db18c6a', '8ab22a3f799fa3c8', '5a104f31baf2d4c7', '3289bd7b3f9375d9', 'b79ed6b0a1bbc564', '69ab1464d59a56bf',
    '37ce932ed7b74330', '48d6acea267b60a1', 'd66760db2733f3a0', 'cc86154e736d22d5', 'cf3386d9cbcea612', '974dc3ccef84a765',
    '5a159c3acb6c6581', '2e6f02ae1062b0b7', 'ea57f3d28b83216f', 'ea8ced70be4fd6d4', '7119143ca2a4e71d', 'ec54640282d7f9f8',
    '725f78c19bf0a09c', '70d1100f21ec98be', '386c2ac3659a71cf', '9ae590e9827ec4be', 'aa58bebef85c1ce2', 'aff109d5399c80fd',
    '6b638ae4f6dcb409', 'c93cb90e69c32f74', 'b895e39637c7308d', 'cb79503bdf48e1ed', 'd745a28084e97ba0', '2c5c21a1b21a86e3',
    '023d89e18e8165c1', '569cb31a3c33f218', '025c0e2bcb666670', 'f5235f334ddd239b', '097c8e23ba56862e', '2432672989d4fc40',
    '4c12477927d9c982', '8c3d1470571b629a', 'c21d7bf54d6774be', 'b864fd8b09105caf', '12143e8739e46bd2', '9fbc77a23dab8cf3',
    '7b04626899f5747d', '8658a0491361a489', 'c073a196125e8993', 'c2ff2c1bb3136c74', '0804fffd6156b12f', 'd85284f2dadcfc6f',
    'd310fa35acf23c20', '9df41cc44ae19740', 'bb50d28d5cfe053c', '0fbf448498eaa69d', '84cf0844e571f1f2', 'df76465401404336',
    'b6c83e96edeaf0a2', '96253229f96044f9', '501e0958441d228d', '9e73940dbafb65d0', 'd3d757bfa81a1e63', '8ee54453d9b60ccd',
    'ef410f0aea341bae',
  ]);
  const iz = (s, y) => createHash('sha256').update(JSON.stringify([s, y.ad, y.puan, y.metin, y.tarih, y.kaynak, y.url, y.kullanilmadan === true, y.ceviri || '', y.orijinal || ''])).digest('hex').slice(0, 16);
  const tum = Object.entries(Y).flatMap(([s, l]) => (Array.isArray(l) ? l : []).map((y) => [s, y]));
  assert.ok(tum.length <= 73, `yorum sayısı 73'ü aşamaz (şu an ${tum.length})`);
  assert.ok(tum.filter(([, y]) => y.kullanilmadan !== true).length <= 68, 'görünen yorum sayısı 68\'i aşamaz');
  const yabanci = tum.filter(([s, y]) => !IZ.has(iz(s, y))).map(([s, y]) => `${s}: ${String(y.metin || '').slice(0, 40)}`);
  assert.deepStrictEqual(yabanci, [], 'yeni ya da değiştirilmiş yorum');
});

test('ürün kullanılmadan yazılan yorumlar işaretli ve sayfada gösterilmiyor', async () => {
  const Y = C('yorumlar.json').yorumlar || {};
  // Emre'nin isteği (2026-12-21): bu yorumlar ürün deneyimi içermez; silinmez, işaretlenir.
  const KULLANILMADAN = [
    ['navbow', 'Henüz kullanamadım ama tertemiz ve harika'],
    ['navbow-plus', "Can't wait to take this beauty down to the coast"],
    ['mixpro', 'Looks good, can’t wait to try it.!!'],
    ['mix', 'Still not arrived'],
    ['swii', 'Looks like a brilliant way to keep the little ones entertained'],
  ];
  const { gosterilenYorumlar, kaynakAdi, kaynakOzet } = await import('../lib/site.js');
  for (const [slug, parca] of KULLANILMADAN) {
    const y = (Y[slug] || []).find((x) => (x.metin || '').includes(parca) || (x.orijinal || '').includes(parca));
    assert.ok(y, `${slug}: yorum bulunamadı (${parca})`);
    assert.strictEqual(y.kullanilmadan, true, `${slug}: kullanilmadan: true olmalı (${parca})`);
    assert.ok(!gosterilenYorumlar(slug).includes(y), `${slug}: işaretli yorum gösterilmemeli`);
  }
  for (const [slug, list] of Object.entries(Y)) {
    const g = gosterilenYorumlar(slug);
    assert.strictEqual(g.length, list.filter((y) => y.kullanilmadan !== true).length, slug);
    assert.ok(g.every((y, i) => i === 0 || g[i - 1].tarih >= y.tarih), `${slug}: en yeni üstte`);
  }
  // Saf süzgeç: yalnız işaretli yorumlar düşer; hepsi işaretliyse liste boş kalır (bölüm çıkmaz)
  const T = { a: [{ tarih: '2026-01-01', kaynak: 'Hepsiburada' }, { tarih: '2026-02-01', kaynak: 'store.sublue.com', kullanilmadan: true }, { tarih: '2026-03-01', kaynak: 'store.sublue.com', kullanilmadan: false }], b: [{ tarih: '2026-01-01', kullanilmadan: true }] };
  assert.deepStrictEqual(gosterilenYorumlar('a', T).map((y) => y.tarih), ['2026-03-01', '2026-01-01']);
  assert.deepStrictEqual(gosterilenYorumlar('b', T), []);
  assert.deepStrictEqual(gosterilenYorumlar('yok', T), []);
  assert.strictEqual(kaynakOzet(gosterilenYorumlar('a', T)), 'store.sublue.com ve Hepsiburada');
  assert.strictEqual(kaynakAdi('store.sublue.com'), 'store.sublue.com (SUBLUE resmi mağazası)');
  assert.strictEqual(kaynakAdi('Hepsiburada'), 'Hepsiburada');
});

// ---- kategori sayfaları, karşılaştırma ve yönlendirmeler: sayfaya doğrudan HTML olarak basılan içerik güvenli olmalı
const HTML_BAD = [/<(script|iframe|style|object|embed|form|input|link|meta|base|svg|math)\b/i, /\son[a-z]+\s*=/i, /javascript:|vbscript:|data:text\/html/i, /\bsrcdoc\s*=/i];
const htmlOk = (w, h, errs) => { if (typeof h === 'string') for (const re of HTML_BAD) if (re.test(h)) errs.push(`${w}: ${re}`); };
test('kategori sayfaları, karşılaştırma metni ve yönlendirmeler güvenli ve tutarlı', () => {
  const errs = [];
  const RES = new Set([...fs.readdirSync(path.join(ROOT, 'app'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name),
    'api', 'img', 'assets', '_next', 'robots.txt', 'sitemap.xml', 'manifest.webmanifest', 'favicon.ico']);
  const K = fs.existsSync(path.join(ROOT, 'content', 'kategoriler.json')) ? C('kategoriler.json').pages || [] : [];
  for (const k of K) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(k.slug) || RES.has(k.slug)) errs.push('kategori adresi geçersiz veya mevcut bir sayfayla çakışıyor: ' + k.slug);
    for (const f of ['title', 'desc', 'h1', 'intro']) if (!k[f]) errs.push(`${k.slug}: ${f} eksik`);
    htmlOk(k.slug + '.intro', k.intro, errs);
    for (const s of k.sections || []) { htmlOk(`${k.slug}#${s.id}`, s.html, errs); if (!/^[a-z0-9-]+$/.test(s.id || '')) errs.push('bölüm kimliği: ' + s.id); }
    for (const p of k.products || []) if (!SLUGS.has(p)) errs.push(`${k.slug}: ürün yok ${p}`);
    for (const g of k.guides || []) if (!SIRA.order.includes(g)) errs.push(`${k.slug}: rehber yok ${g}`);
    for (const re of BAD) if (re.test(JSON.stringify(k))) errs.push(`${k.slug}: yasak ifade ${re}`);
  }
  htmlOk('karsilastirma.guideHtml', C('karsilastirma.json').guideHtml, errs);
  for (const g of SIRA.order) htmlOk('rehber/' + g, fs.readFileSync(path.join(ROOT, 'content', 'rehber', g + '.html'), 'utf8').replace(/^<!--[\s\S]*?-->/, ''), errs);
  const Y = fs.existsSync(path.join(ROOT, 'content', 'yonlendirmeler.json')) ? C('yonlendirmeler.json') : {};
  for (const [a, b] of Object.entries(Y)) {
    if (!/^\/[a-z0-9/-]+$/.test(a)) errs.push('yönlendirme kaynağı: ' + a);
    if (!/^\/[a-z0-9/-]+(#[a-z0-9-]+)?$/.test(b)) errs.push('yönlendirme hedefi yalnızca site içi yol olmalı: ' + b);
    if (Y[b.split('#')[0]]) errs.push('zincirleme yönlendirme: ' + a);
    const [p, h] = b.split('#');
    const f = path.join(ROOT, 'content', p.slice(1) + '.html');
    if (p.startsWith('/rehber/') && !fs.existsSync(f)) errs.push('yönlendirme hedefi yok: ' + b);
    else if (h && p.startsWith('/rehber/') && !fs.readFileSync(f, 'utf8').includes(`id="${h}"`)) errs.push('çapa yok: ' + b);
  }
  assert.deepStrictEqual(errs, []);
});

// =============== arama başlığı ve açıklaması
test('seo.json ve başlık yardımcısı: başlık ≤65, açıklama ≤160 karakter', () => {
  const errs = [];
  for (const [k, v] of Object.entries(SEO)) {
    if (kisaBaslik(v.title || '').length > TITLE_MAX) errs.push(`${k || 'ana sayfa'}: başlık ${v.title.length} karakter`);
    if ((v.desc || '').length > DESC_MAX) errs.push(`${k || 'ana sayfa'}: açıklama ${v.desc.length} karakter`);
  }
  assert.deepStrictEqual(errs, []);
  assert.strictEqual(kisaBaslik('Aksesuarlar | SUBLUE İzmir'), 'Aksesuarlar | SUBLUE İzmir');
  const uzun = 'Sea scooter nereden alınır? Güvenli alışveriş rehberi';
  assert.strictEqual(kisaBaslik(uzun + ' | SUBLUE İzmir Rehber'), uzun);
});

// =============== kılavuz değerleri (Emre'nin kararı, 2027-01-01: kılavuz ve sublue.com'da ne yazıyorsa o)
test('güvenlik bilgileri kılavuzla uyumlu: şamandıra 5 m, BN Pro 21 m³/saat', () => {
  const dosyalar = fs.readdirSync(path.join(ROOT, 'content'), { recursive: true }).map(String).filter((f) => /\.(json|html)$/.test(f) && !f.includes('yorumlar'));
  const errs = [];
  for (const f of dosyalar) {
    const s = fs.readFileSync(path.join(ROOT, 'content', f), 'utf8');
    for (const re of [/şamandıra(yla)?( takılıyken)?[^.;<"]{0,30}\b10 ?(m\b|metre)/i, /(?<![\d.,])18\s*(m³|m3|m&sup3;|m<sup>3|metreküp)|saatte\s+(yaklaşık\s+)?18(?![\d.,])/i]) { const m = re.exec(s); if (m) errs.push(`${f}: ${m[0]}`); }
  }
  assert.deepStrictEqual(errs, []);
});
test('BN Pro eski emiş değerinin bütün yazımları yakalanır', () => {
  const re = /(?<![\d.,])18\s*(m³|m3|m&sup3;|m<sup>3|metreküp)|saatte\s+(yaklaşık\s+)?18(?![\d.,])/i;
  for (const t of ['18 m³/saat', '18m³', '18 m3', '18 metreküp', 'saatte 18 m³', 'saatte yaklaşık 18']) assert.match(t, re);
  for (const t of ['21 m³/saat', '1,18 m³', 'saatte 180', '18 dk yüksek hız']) assert.doesNotMatch(t, re);
});
