#!/usr/bin/env node
// Sitede kullanılan tüm dış görselleri kendi sunucumuza alır: public/img/<id>-<genişlik>.webp + public/img/manifest.json
// lib/site.js img() manifestte olan görseli yerelden sunar; olmayan görsel eskisi gibi kaynağından gelir.
// Çalıştırma (GitHub Actions "Görseller" iş akışı yapar): npm i --no-save sharp && node scripts/gorselleri-cek.mjs
// Yeni görsel eklendikçe yalnızca eksikler indirilir; kaynağı silinen görselin kopyası korunur.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
process.chdir(ROOT);
const require = createRequire(import.meta.url);
const sharp = require(require.resolve('sharp', { paths: [ROOT, ...(process.env.NODE_PATH || '').split(path.delimiter).filter(Boolean)] }));
const site = await import(path.join(ROOT, 'lib', 'site.js'));

const OUT = path.join(ROOT, 'public', 'img');
const MAN = path.join(OUT, 'manifest.json');
const WIDTHS = [480, 960, 1600];
const IMG_RE = /https?:\/\/[^\s"'()<>]+?\.(?:jpe?g|png|webp|gif|avif)(?:\?[^\s"'()<>]*)?/gi;

fs.mkdirSync(OUT, { recursive: true });
const man = fs.existsSync(MAN) ? JSON.parse(fs.readFileSync(MAN, 'utf8')) : { images: {}, failed: {} };
man.images ||= {}; man.failed ||= {};

// 1) kullanılan görseller: ürünler/aksesuarlar (göreli CDN adresleri dahil) + içerikteki tüm mutlak görsel adresleri
const urls = new Set(site.usedImageUrls());
for (const g of site.GUIDES) if (g.img) urls.add(site.src(g.img));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
for (const f of walk(path.join(ROOT, 'content'))) {
  if (!/\.(json|html)$/.test(f)) continue;
  for (const m of fs.readFileSync(f, 'utf8').matchAll(IMG_RE)) urls.add(m[0].replace(/&amp;/g, '&'));
}
// YouTube küçük resimleri ve kendi alanımız hariç
const todo = [...urls].filter((u) => /^https?:/.test(u) && !/ytimg\.com|youtube\.com|sublueizmir\.com/.test(u) && !man.images[u]);
console.log(`kullanılan görsel: ${urls.size} · zaten yerelde: ${Object.keys(man.images).length} · indirilecek: ${todo.length}`);

const id = (u) => crypto.createHash('sha1').update(u).digest('hex').slice(0, 12);
async function fetchBuf(u) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': 'Mozilla/5.0 (compatible; sublueizmir.com image mirror)' }, signal: AbortSignal.timeout(60000) });
      if (r.status === 404 || r.status === 410) throw Object.assign(new Error('HTTP ' + r.status), { kalici: true });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (e.kalici || i === 2) throw e;
      await new Promise((res) => setTimeout(res, 2000 * (i + 1)));
    }
  }
}

let ok = 0, bad = 0;
async function one(u) {
  try {
    const buf = await fetchBuf(u);
    const meta = await sharp(buf, { failOn: 'none' }).metadata();
    const k = id(u), ws = [];
    for (const w of WIDTHS) {
      // küçük orijinal büyütülmez: orijinalden geniş boyut üretilmez (en küçük boyut her zaman üretilir)
      if (ws.length && meta.width && w > meta.width * 1.15) break;
      await sharp(buf, { failOn: 'none' }).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(OUT, `${k}-${w}.webp`));
      ws.push(w);
    }
    man.images[u] = { id: k, w: ws, ow: meta.width || null, oh: meta.height || null, alindi: new Date().toISOString().slice(0, 10) };
    delete man.failed[u]; ok++;
  } catch (e) {
    man.failed[u] = String(e.message || e).slice(0, 120); bad++;
    console.warn('alınamadı:', u, '→', man.failed[u]);
  }
}
const q = [...todo];
await Promise.all(Array.from({ length: 4 }, async () => { while (q.length) await one(q.shift()); }));

// artık kullanılmayan görseller silinmez (geri dönüş ihtimaline karşı); manifest sıralı yazılır
man.images = Object.fromEntries(Object.entries(man.images).sort(([a], [b]) => a.localeCompare(b)));
man.failed = Object.fromEntries(Object.entries(man.failed).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync(MAN, JSON.stringify(man, null, 1) + '\n');
console.log(`alındı: ${ok} · alınamadı: ${bad} · toplam yerel: ${Object.keys(man.images).length}`);
