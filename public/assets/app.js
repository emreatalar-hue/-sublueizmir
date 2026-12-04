(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Scroll reveal
  var rv = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    rv.forEach(function (el) { el.classList.add('pre'); io.observe(el); });
  }

  // --- Model bulucu
  var finder = document.querySelector('.finder');
  if (finder && window.FINDER) {
    var ans = {};
    var pick = function () {
      var y = ans.yer, k = ans.kim, o = ans.oncelik;
      if (y === 'temizlik') return ['bn-pro', 'bluenexus'];
      if (y === 'cekim') return o === 'hafif' ? ['navbow', 'h1-plus'] : ['navbow-plus', 'navbow', 'h1-plus'];
      if (k === 'cocuk') return y === 'havuz' ? ['swii', 'hagul-ez'] : ['hagul-ez', 'mix'];
      if (y === 'tekne') return o === 'hafif' ? ['navbow', 'vapor'] : ['vapor-pro', 'vapor'];
      if (y === 'dalis') {
        if (k === 'aile') return ['mixpro', 'navbow'];
        return o === 'hiz' ? ['vapor', 'navbow-plus'] : o === 'hafif' ? ['navbow', 'mixpro'] : ['navbow-plus', 'vapor'];
      }
      if (k === 'aile') return o === 'hafif' ? ['mix', 'mixpro'] : ['mixpro', 'mix'];
      return ['mixpro', 'navbow'];
    };
    var show = function (n) {
      finder.querySelectorAll('.f-step').forEach(function (s) { s.hidden = +s.dataset.step !== n; });
    };
    var esc = function (t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
    var result = function () {
      show(0);
      var res = finder.querySelector('.f-res');
      var list = pick().map(function (s) {
        var p = window.FINDER[s]; if (!p) return '';
        return '<a class="f-card" href="' + p.u + '"><b>' + esc(p.n) + '</b><span>' + esc(p.t) + '</span><em class="' + (p.s ? 'in' : 'out') + '">' + (p.s ? 'Stokta · Aynı gün teslim' : 'Stokta yok · talep edin') + '</em></a>';
      }).join('');
      var names = pick().map(function (s) { return (window.FINDER[s] || {}).n; }).join(', ');
      var msg = encodeURIComponent('Merhaba, model bulucu bana şunları önerdi: ' + names + '. Bilgi almak istiyorum.');
      res.innerHTML = '<h3>Size önerimiz</h3><div class="f-cards">' + list + '</div><div class="btns"><a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/' + window.WA + '?text=' + msg + '">Önerileri WhatsApp\'tan Sor</a><button type="button" class="btn btn-ghost f-reset">Yeniden Başla</button></div>';
      res.hidden = false;
      res.querySelector('.f-reset').addEventListener('click', function () { ans = {}; res.hidden = true; show(1); finder.querySelectorAll('.f-opts button').forEach(function (b) { b.classList.remove('sel'); }); });
    };
    finder.querySelectorAll('.f-opts button').forEach(function (b) {
      b.addEventListener('click', function () {
        ans[b.dataset.k] = b.dataset.v;
        b.parentNode.querySelectorAll('button').forEach(function (x) { x.classList.toggle('sel', x === b); });
        var step = +b.closest('.f-step').dataset.step;
        if (b.dataset.v === 'temizlik' || step === 3) { setTimeout(result, 180); } else { setTimeout(function () { show(step + 1); }, 180); }
      });
    });
  }

  // --- Karşılaştırma: seç ve sırala
  var tbl = document.getElementById('cmp');
  if (tbl) {
    document.querySelectorAll('.cmp-pick input').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var row = tbl.querySelector('tr[data-m="' + cb.dataset.m + '"]');
        if (row) row.hidden = !cb.checked;
        var bar = document.querySelector('.bar[data-m="' + cb.dataset.m + '"]');
        if (bar) bar.hidden = !cb.checked;
        cb.parentNode.classList.toggle('off', !cb.checked);
      });
    });
    var num = function (t) { var m = t.replace(',', '.').match(/[\d.]+/); var v = m ? parseFloat(m[0]) : -1; if (/km\/s/.test(t)) v = v / 3.6; return v; };
    tbl.querySelectorAll('th[data-sort]').forEach(function (th, i) {
      var dir = 1;
      th.addEventListener('click', function () {
        var idx = Array.prototype.indexOf.call(th.parentNode.children, th);
        var body = tbl.tBodies[0];
        var rows = Array.prototype.slice.call(body.rows);
        rows.sort(function (a, b) {
          var x = a.cells[idx].textContent, y = b.cells[idx].textContent;
          return th.dataset.sort === 'num' ? (num(y) - num(x)) * dir : x.localeCompare(y, 'tr') * dir;
        });
        dir = -dir;
        rows.forEach(function (r) { body.appendChild(r); });
        tbl.querySelectorAll('th').forEach(function (h) { h.classList.remove('sorted'); });
        th.classList.add('sorted');
      });
    });
  }

  // --- Karşılaştırma grafiği
  var mets = document.querySelectorAll('.mets button');
  if (mets.length) {
    var apply = function (btn) {
      var k = btn.dataset.k, mx = parseFloat(btn.dataset.max);
      mets.forEach(function (b) { b.classList.toggle('sel', b === btn); });
      document.querySelectorAll('.bar').forEach(function (bar) {
        var v = parseFloat(bar.dataset[k]) || 0;
        bar.querySelector('i').style.width = (v ? Math.max(4, v / mx * 100) : 0) + '%';
        bar.querySelector('.bv').textContent = v ? String(v).replace('.', ',') : '—';
      });
    };
    mets.forEach(function (b) { b.addEventListener('click', function () { apply(b); }); });
    apply(mets[0]);
  }

  // --- Galeri büyütme
  var main = document.getElementById('main-img');
  if (main) {
    var thumbs = Array.prototype.slice.call(document.querySelectorAll('.thumbs img'));
    var srcs = thumbs.length ? thumbs.map(function (t) { return t.dataset.zoom || t.dataset.full || t.src; }) : [main.dataset.zoom || main.src];
    var cur = 0;
    thumbs.forEach(function (t, i) { t.addEventListener('click', function () { cur = i; main.src = t.dataset.full || t.src; }); });
    var lb = document.createElement('div');
    lb.className = 'lb'; lb.hidden = true;
    lb.innerHTML = '<button class="lb-x" aria-label="Kapat">×</button><button class="lb-p" aria-label="Önceki">‹</button><img alt=""><button class="lb-n" aria-label="Sonraki">›</button>';
    document.body.appendChild(lb);
    var im = lb.querySelector('img');
    var set = function (i) { cur = (i + srcs.length) % srcs.length; im.src = srcs[cur]; };
    var open = function () { set(cur); lb.hidden = false; };
    var close = function () { lb.hidden = true; };
    main.addEventListener('click', open);
    lb.querySelector('.lb-x').addEventListener('click', close);
    lb.querySelector('.lb-p').addEventListener('click', function () { set(cur - 1); });
    lb.querySelector('.lb-n').addEventListener('click', function () { set(cur + 1); });
    lb.addEventListener('click', function (ev) { if (ev.target === lb) close(); });
    document.addEventListener('keydown', function (ev) {
      if (lb.hidden) return;
      if (ev.key === 'Escape') close();
      if (ev.key === 'ArrowLeft') set(cur - 1);
      if (ev.key === 'ArrowRight') set(cur + 1);
    });
    if (srcs.length < 2) { lb.querySelector('.lb-p').hidden = true; lb.querySelector('.lb-n').hidden = true; }
  }

  // --- YouTube: tıklayınca sayfada oynat
  document.querySelectorAll('.vid[data-yt]').forEach(function (a) {
    var id = a.dataset.yt; if (!id) return;
    a.addEventListener('click', function (ev) {
      ev.preventDefault();
      var th = a.querySelector('.vid-th');
      th.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      a.classList.add('playing');
    });
  });

  // --- Menü
  var bg = document.querySelector('.burger');
  if (bg) bg.addEventListener('click', function () { var o = document.body.classList.toggle('menu-open'); bg.setAttribute('aria-expanded', o); });
  document.querySelectorAll('.dd-btn').forEach(function (b) {
    b.addEventListener('click', function (ev) { ev.stopPropagation(); var dd = b.parentNode; var o = dd.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
  });
  // Masaüstünde fare menüden çıkınca hemen kapanmasın (çapraz/aşağı hareket için kısa tolerans)
  if (window.matchMedia && window.matchMedia('(hover: hover) and (min-width: 1025px)').matches) {
    document.querySelectorAll('.dd').forEach(function (dd) {
      var t;
      dd.addEventListener('mouseenter', function () { clearTimeout(t); dd.classList.add('hov'); });
      dd.addEventListener('mouseleave', function () { clearTimeout(t); t = setTimeout(function () { dd.classList.remove('hov'); }, 300); });
    });
  }
  document.addEventListener('click', function (ev) { document.querySelectorAll('.dd.open').forEach(function (d) { if (!d.contains(ev.target)) d.classList.remove('open'); }); });
  document.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { document.body.classList.remove('menu-open'); document.querySelectorAll('.dd.open').forEach(function (d) { d.classList.remove('open'); }); }); });

  // --- E-posta (bot koruması)
  document.querySelectorAll('a.em').forEach(function (a) {
    var addr = a.dataset.u.split('').reverse().join('') + '@' + a.dataset.d.split('').reverse().join('');
    a.href = 'mai' + 'lto:' + addr; a.textContent = addr;
  });

  // --- Yukarı çık
  var tt = document.querySelector('.totop');
  if (tt) {
    window.addEventListener('scroll', function () { tt.classList.toggle('show', window.scrollY > 700); }, { passive: true });
    tt.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  }

  // --- Site içi arama
  var sr = document.querySelector('.srch'), sb2 = document.querySelector('.srch-btn');
  if (sr && sb2 && window.SEARCH) {
    var inp = sr.querySelector('input'), res = sr.querySelector('.srch-res'), pre = window.SITE_PRE || '';
    var norm = function (t) { return (t || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    var esc2 = function (t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
    var render = function () {
      var q = norm(inp.value.trim());
      var list = window.SEARCH.filter(function (x) { return !q || norm(x.n + ' ' + x.c + ' ' + x.t).indexOf(q) >= 0; }).slice(0, 10);
      res.innerHTML = list.length ? list.map(function (x, i) { return '<a href="' + pre + x.u + '"' + (i === 0 ? ' class="act"' : '') + '><b>' + esc2(x.n) + (x.c !== 'Sayfa' ? '<em class="' + (x.s ? 'in' : 'out') + '">' + (x.s ? 'Stokta' : 'Stokta yok') + '</em>' : '') + '</b><small>' + esc2(x.c) + ' · ' + esc2(x.t) + '</small></a>'; }).join('') : '<p class="hint" style="padding:12px">Sonuç bulunamadı. WhatsApp\'tan sorabilirsiniz.</p>';
    };
    var openS = function () { sr.hidden = false; inp.value = ''; render(); setTimeout(function () { inp.focus(); }, 30); };
    var closeS = function () { sr.hidden = true; };
    sb2.addEventListener('click', openS);
    sr.querySelector('.srch-x').addEventListener('click', closeS);
    sr.addEventListener('click', function (ev) { if (ev.target === sr) closeS(); });
    inp.addEventListener('input', render);
    inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { var a = res.querySelector('a'); if (a) location.href = a.href; } if (ev.key === 'Escape') closeS(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === '/' && sr.hidden && !/input|textarea/i.test(ev.target.tagName)) { ev.preventDefault(); openS(); } });
  }

  // --- Ürün sekmeleri
  var tb = document.querySelector('.tabbar');
  if (tb) {
    var panes = document.querySelectorAll('.pane');
    var showT = function (k) {
      tb.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.t === k); });
      panes.forEach(function (p) { p.classList.toggle('on', p.dataset.t === k); });
    };
    tb.querySelectorAll('button').forEach(function (b) { b.addEventListener('click', function () { showT(b.dataset.t); }); });
    showT((location.hash.match(/^#t-(\w+)/) || [])[1] || 'ozellik');
  }

  // --- Video listesi
  var plm = document.querySelector('.pl-main');
  document.querySelectorAll('.pl-i').forEach(function (it) {
    it.addEventListener('click', function (ev) {
      if (!it.dataset.yt || !plm) return;
      ev.preventDefault();
      document.querySelectorAll('.pl-i').forEach(function (x) { x.classList.toggle('on', x === it); });
      plm.querySelector('.vid-th').innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + it.dataset.yt + '?autoplay=1&rel=0" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
      plm.classList.add('playing');
      plm.querySelector('.pl-cap b').textContent = it.querySelector('.pl-t b').textContent;
      plm.querySelector('.pl-cap span').textContent = it.querySelector('.pl-t small').textContent;
      plm.dataset.yt = '';
    });
  });
  if (plm) plm.addEventListener('click', function (ev) {
    if (!plm.dataset.yt) { if (plm.classList.contains('playing')) ev.preventDefault(); return; }
    ev.preventDefault();
    plm.querySelector('.vid-th').innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + plm.dataset.yt + '?autoplay=1&rel=0" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
    plm.classList.add('playing'); plm.dataset.yt = '';
  });

  // --- Hız modu
  var md = document.querySelector('.modes');
  if (md) {
    var mxv = parseFloat(md.dataset.max);
    var setM = function (b) {
      md.querySelectorAll('.m-btns button').forEach(function (x) { x.classList.toggle('sel', x === b); });
      var v = parseFloat(b.dataset.v);
      md.querySelector('.gauge i').style.width = (v / mxv * 100) + '%';
      var f = function (n, d) { return n.toFixed(d).replace('.', ','); };
      md.querySelector('.m-ms').textContent = f(v, 1);
      md.querySelector('.m-kmh').textContent = f(v * 3.6, 1);
      md.querySelector('.m-min').textContent = Math.round(v * 60);
    };
    md.querySelectorAll('.m-btns button').forEach(function (b) { b.addEventListener('click', function () { setM(b); }); });
    setM(md.querySelector('.m-btns button.sel') || md.querySelector('.m-btns button'));
  }

  // --- Son bakılanlar
  try {
    var key = 'sublueizmir_rv', rvList = JSON.parse(localStorage.getItem(key) || '[]');
    var cur = window.CUR;
    var wrap = document.querySelector('.rv-wrap');
    var shown = rvList.filter(function (x) { return !cur || x.slug !== cur.slug; }).slice(0, 4);
    if (wrap && shown.length) {
      var p2 = window.SITE_PRE || '';
      wrap.querySelector('.rv').innerHTML = shown.map(function (x) { var d = document.createElement('div'); d.textContent = x.n; var t = document.createElement('div'); t.textContent = x.t; return '<a href="' + p2 + x.u + '"><b>' + d.innerHTML + '</b><span>' + t.innerHTML + '</span></a>'; }).join('');
      wrap.hidden = false;
    }
    if (cur) { rvList = [cur].concat(rvList.filter(function (x) { return x.slug !== cur.slug; })).slice(0, 8); localStorage.setItem(key, JSON.stringify(rvList)); }
  } catch (e) {}

  // --- Çerez onayı ve harici içerik
  var CK = 'sublueizmir_consent', consent = null;
  try { consent = localStorage.getItem(CK); } catch (e) {}
  var ckEl = document.querySelector('.ck');
  var loadExternal = function () {
    document.querySelectorAll('iframe.consent-frame[data-src]').forEach(function (f) { f.src = f.dataset.src; f.removeAttribute('data-src'); });
    document.querySelectorAll('.map').forEach(function (m) { m.classList.remove('blocked'); });
    if (document.querySelector('.instagram-media') && !document.getElementById('ig-embed')) {
      var sc = document.createElement('script'); sc.id = 'ig-embed'; sc.async = true; sc.src = 'https://www.instagram.com/embed.js'; document.body.appendChild(sc);
    }
  };
  var setConsent = function (v) { consent = v; try { localStorage.setItem(CK, v); } catch (e) {} if (ckEl) ckEl.hidden = true; if (v === 'all') loadExternal(); else document.querySelectorAll('.map').forEach(function (m) { m.classList.add('blocked'); }); };
  if (ckEl) {
    ckEl.querySelector('.ck-all').addEventListener('click', function () { setConsent('all'); });
    ckEl.querySelector('.ck-nec').addEventListener('click', function () { setConsent('necessary'); });
    if (!consent) ckEl.hidden = false;
  }
  document.querySelectorAll('.ck-open').forEach(function (b) { b.addEventListener('click', function () { if (ckEl) ckEl.hidden = false; }); });
  if (consent === 'all') loadExternal(); else if (consent === 'necessary') document.querySelectorAll('.map').forEach(function (m) { m.classList.add('blocked'); });

  // --- SSS arama ve kategori
  var fqs = document.querySelector('.fq-s');
  if (fqs) {
    var cat = '*';
    var nrm = function (t) { return (t || '').toLocaleLowerCase('tr'); };
    var apply2 = function () {
      var q = nrm(fqs.value.trim()), any = false;
      document.querySelectorAll('.fq-g').forEach(function (g) {
        var gv = false;
        g.querySelectorAll('.faq').forEach(function (d) {
          var ok = (cat === '*' || g.dataset.c === cat) && (!q || nrm(d.textContent).indexOf(q) >= 0);
          d.hidden = !ok; if (ok) gv = true;
          if (q && ok) d.open = true;
        });
        g.hidden = !gv; if (gv) any = true;
      });
      document.querySelector('.fq-none').hidden = any;
    };
    fqs.addEventListener('input', apply2);
    document.querySelectorAll('.fq-c').forEach(function (c) { c.addEventListener('click', function () { cat = c.dataset.c; document.querySelectorAll('.fq-c').forEach(function (x) { x.classList.toggle('on', x === c); }); apply2(); }); });
  }

  // --- Instagram'da paylaş
  var toast = function (t) { var d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3500); };
  document.querySelectorAll('.ig-share').forEach(function (b) {
    b.addEventListener('click', function () {
      var url = b.dataset.url, title = b.dataset.title;
      if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
      var done = function () { toast('Bağlantı kopyalandı. Instagram\'da hikâyenize veya mesajınıza yapıştırabilirsiniz.'); window.open('https://www.instagram.com/', '_blank', 'noopener'); };
      try { navigator.clipboard.writeText(url).then(done, done); } catch (e) { done(); }
    });
  });

  // --- Bağlantı kopyala
  document.querySelectorAll('.copy').forEach(function (b) {
    b.addEventListener('click', function () {
      var done = function () { b.textContent = 'Kopyalandı ✓'; setTimeout(function () { b.textContent = 'Bağlantıyı kopyala'; }, 1800); };
      try { navigator.clipboard.writeText(b.dataset.url).then(done, function () { b.textContent = b.dataset.url; }); }
      catch (e) { b.textContent = b.dataset.url; }
    });
  });

  // --- Yapışkan satın al çubuğu
  var sb = document.querySelector('.sticky-buy'), buy = document.querySelector('.buy');
  if (sb && buy && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { var on = !es[0].isIntersecting && es[0].boundingClientRect.top < 0; sb.classList.toggle('show', on); document.body.classList.toggle('sb-on', on); }).observe(buy);
  }
})();

/* ===== v7: varyantlar, canlı fiyat, stok bildirimi, açık/kapalı, analitik ===== */
(function () {
  var C = window.SCFG || {};
  var track = function (name, params) {
    try { if (window.gtag) gtag('event', name, params || {}); } catch (e) {}
  };
  window.sTrack = track;

  /* --- analitik (yalnızca GA kimliği tanımlıysa ve çerez onayı 'all' ise) --- */
  var gaLoaded = false;
  window.loadGA = function () {
    if (!C.ga || gaLoaded) return; gaLoaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + C.ga; document.head.appendChild(s);
    gtag('js', new Date()); gtag('config', C.ga, { anonymize_ip: true });
  };
  try { if (localStorage.getItem('sublueizmir_consent') === 'all') window.loadGA(); } catch (e) {}
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.ck-all'); if (b) setTimeout(window.loadGA, 50);
    var a = ev.target.closest && ev.target.closest('a,button'); if (!a) return;
    var name = a.dataset.ev;
    if (!name) {
      var h = a.getAttribute('href') || '';
      if (h.indexOf('wa.me') > -1 || h.indexOf('whatsapp') > -1) name = 'whatsapp_click';
      else if (h.indexOf('sualtiscooter.com') > -1) name = 'buy_click';
      else if (h.indexOf('tel:') === 0) name = 'phone_click';
      else if (h.indexOf('instagram.com') > -1) name = 'instagram_click';
      else if (a.dataset.yt) name = 'video_play';
    }
    if (name) track(name, { label: (a.textContent || '').trim().slice(0, 60), page: location.pathname, url: a.href || '' });
  }, true);

  /* --- şu an açık mıyız? (Europe/Istanbul, hafta içi 09-17) --- */
  var openEl = document.querySelectorAll('[data-open]');
  if (openEl.length) {
    var now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Istanbul' }));
    var d = now.getDay(), m = now.getHours() * 60 + now.getMinutes();
    var open = d >= 1 && d <= 5 && m >= 540 && m < 1020;
    var txt;
    if (open) { var left = 1020 - m; txt = 'Şu an açığız' + (left <= 60 ? ' · ' + left + ' dk içinde kapanıyoruz' : ''); }
    else {
      var nd = (d === 5 && m >= 1020) || d === 6 ? 'Pazartesi' : d === 0 ? 'Pazartesi' : (m < 540 ? 'bugün' : 'yarın');
      txt = 'Şu an kapalıyız · ' + nd + ' 09.00\'da açığız';
    }
    openEl.forEach(function (el) { el.textContent = txt; el.classList.add(open ? 'is-open' : 'is-closed'); el.hidden = false; });
  }

  /* --- renk / paket seçimi --- */
  document.querySelectorAll('.vbox').forEach(function (box) {
    box.addEventListener('click', function (ev) {
      var c = ev.target.closest('.vc'); if (!c) return;
      box.querySelectorAll('.vc').forEach(function (x) { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
      var ins = c.dataset.s === '1', prod = box.dataset.prod, n = c.dataset.n;
      box.querySelector('.vname').textContent = n;
      var pv = box.querySelector('.pv'); pv.textContent = c.dataset.p || '—'; pv.dataset.pmu = c.dataset.pmu;
      var num = function (t) { return parseFloat((t || '').replace(/[^\d,]/g, '').replace(',', '.')) || 0; };
      var lpEl = box.querySelector('.plp'), dEl = box.querySelector('.pdisc'), lp = c.dataset.lp, pn = num(c.dataset.p), ln = num(lp);
      if (lpEl) { var has = lp && ln > pn && pn > 0; lpEl.hidden = !has; dEl.hidden = !has; if (has) { lpEl.textContent = lp; dEl.textContent = '%' + Math.round((1 - pn / ln) * 100) + ' indirim'; } }
      var q = parseInt(c.dataset.q, 10), qEl = box.querySelector('.vqty');
      if (qEl) { var low = ins && q > 0 && q <= 3; qEl.hidden = !low; if (low) qEl.textContent = q === 1 ? '⚡ Bu renkte son 1 adet!' : '⚡ Bu renkte son ' + q + ' adet'; }
      var st = box.querySelector('.vstock'); st.className = 'stock vstock ' + (ins ? 'in' : 'out'); st.textContent = ins ? '● Stokta' : '● Bu renk şu an stokta yok';
      box.querySelector('.voos').hidden = ins;
      var b = box.querySelector('.vbuy'); b.href = c.dataset.u; b.textContent = ins ? 'Satın Al' : "sualtiscooter.com'da Gör";
      var w = box.querySelector('.vwa'), msg = 'Merhaba, ' + prod + ' (' + n + ') ' + (ins ? 'hakkında bilgi almak istiyorum.' : 'için talepte bulunmak istiyorum.');
      w.href = w.href.split('?')[0] + '?text=' + encodeURIComponent(msg); w.textContent = ins ? "WhatsApp'tan Sor" : "WhatsApp'tan Talep Et";
      var nf = box.querySelector('.vnotify'); nf.hidden = ins; var rk = nf.querySelector('[name=renk]'); if (rk) rk.value = n;
      var sb = document.querySelector('.sbuy'); if (sb && ins) { sb.href = c.dataset.u; var sp = document.querySelector('.spv'); if (sp) sp.textContent = c.dataset.p; }
      track('select_color', { product: prod, color: n, in_stock: ins });
    });
  });

  /* --- canlı fiyat & stok (sunucudaki /api/fiyat; yoksa sessizce sabit fiyat kalır) --- */
  var needs = document.querySelector('[data-pmu]');
  if (needs && C.api && location.protocol.indexOf('http') === 0) {
    fetch(C.api + 'fiyat', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.items) return;
      var fmt = function (x) { return Number(x).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' TL'; };
      document.querySelectorAll('.vc[data-pmu]').forEach(function (c) {
        var it = j.items[c.dataset.pmu]; if (!it) return;
        if (it.price) c.dataset.p = fmt(it.price);
        c.dataset.lp = it.list ? fmt(it.list) : '';
        c.dataset.q = (it.qty === null || it.qty === undefined) ? '' : String(it.qty);
        if (it.url && it.url.indexOf('https://www.sualtiscooter.com/') === 0) c.dataset.u = it.url;
        if (typeof it.stock === 'boolean') { c.dataset.s = it.stock ? '1' : '0'; c.classList.toggle('vx', !it.stock); c.title = c.dataset.n + (it.stock ? '' : ' — stokta yok'); }
      });
      document.querySelectorAll('.vbox').forEach(function (box) { var on = box.querySelector('.vc.on'); if (on) on.click(); });
      document.querySelectorAll('[data-acc-pmu]').forEach(function (el) { var it = j.items[el.dataset.accPmu]; if (it && it.price) el.textContent = fmt(it.price); });
      document.querySelectorAll('.vbox').forEach(function (box) {   // tüm renkler tükendiyse ilk stoklu renge geç / sticky bar
        var on = box.querySelector('.vc.on'); if (on && on.dataset.s !== '1') { var alt = box.querySelector('.vc[data-s="1"]'); if (alt) alt.click(); }
      });
      if (j.updated) document.querySelectorAll('.pdate').forEach(function (el) { el.textContent = j.updated; });
    }).catch(function () {});
  }

  /* --- stoğa girince haber ver --- */
  document.querySelectorAll('form.notify').forEach(function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var msg = f.querySelector('.nf-msg'), ad = f.ad.value.trim(), tel = f.tel.value.replace(/[^\d+]/g, '');
      if (ad.length < 2) { msg.textContent = 'Lütfen adınızı yazın.'; f.ad.focus(); return; }
      if (!/^(\+?90)?0?5\d{9}$/.test(tel)) { msg.textContent = 'Lütfen geçerli bir cep telefonu yazın (05xx xxx xx xx).'; f.tel.focus(); return; }
      if (!f.kvkk.checked) { msg.textContent = 'Devam etmek için aydınlatma metni onayını işaretleyin.'; return; }
      var btn = f.querySelector('button'); btn.disabled = true; msg.textContent = 'Gönderiliyor…';
      var urun = f.urun.value + (f.renk.value ? ' (' + f.renk.value + ')' : '');
      var waFallback = function () {
        var t = 'Merhaba, ' + urun + ' stoğa girdiğinde haber almak istiyorum. Ad: ' + ad + ' · Tel: ' + tel;
        msg.innerHTML = 'Talebinizi WhatsApp üzerinden iletmek için <a href="https://wa.me/905321714864?text=' + encodeURIComponent(t) + '" target="_blank" rel="noopener">buraya dokunun</a>.';
        btn.disabled = false;
      };
      if (location.protocol.indexOf('http') !== 0) { waFallback(); return; }
      fetch(f.action, { method: 'POST', body: new FormData(f) }).then(function (r) { return r.json(); }).then(function (j) {
        if (j && j.ok) { msg.textContent = 'Teşekkürler ' + ad.split(' ')[0] + '! ' + urun + ' stoğa girdiğinde sizi arayacağız.'; f.classList.add('done'); track('notify_submit', { product: urun }); }
        else { msg.textContent = (j && j.error) || 'Bir sorun oluştu.'; waFallback(); }
      }).catch(waFallback);
    });
  });
})();

/* ===== rehber: okuma ilerlemesi, içindekiler vurgusu, filtre ===== */
(function () {
  var bar = document.querySelector('.rprog span'), art = document.querySelector('.gbody');
  if (bar && art) {
    var hs = [].slice.call(art.querySelectorAll('h2[id]')), links = {};
    document.querySelectorAll('.gtoc a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var on = function () {
      var r = art.getBoundingClientRect(), tot = r.height - innerHeight * 0.6;
      bar.style.width = Math.max(0, Math.min(100, (-r.top / tot) * 100)) + '%';
      var cur = null; hs.forEach(function (h) { if (h.getBoundingClientRect().top < 140) cur = h.id; });
      for (var k in links) links[k].classList.toggle('on', k === cur);
    };
    addEventListener('scroll', on, { passive: true }); on();
    var done = false; addEventListener('scroll', function () { if (!done && bar.style.width === '100%') { done = true; window.sTrack && sTrack('guide_complete', { page: location.pathname }); } }, { passive: true });
  }
  var gs = document.querySelector('.gsearch'), grid = document.querySelector('.gall');
  if (gs && grid) {
    var cat = '', norm = function (s) { return s.toLocaleLowerCase('tr'); };
    var apply = function () {
      var q = norm(gs.value.trim()), n = 0;
      grid.querySelectorAll('.gcard').forEach(function (c) {
        var ok = (!cat || c.dataset.gc === cat) && (!q || norm(c.textContent).indexOf(q) > -1);
        c.hidden = !ok; if (ok) n++;
      });
      document.querySelector('.gnone').hidden = n > 0;
    };
    gs.addEventListener('input', apply);
    document.querySelectorAll('.gch').forEach(function (b) { b.addEventListener('click', function () {
      document.querySelectorAll('.gch').forEach(function (x) { x.classList.toggle('on', x === b); }); cat = b.dataset.c; apply(); }); });
  }
})();
