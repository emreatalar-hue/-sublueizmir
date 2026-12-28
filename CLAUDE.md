# sublueizmir.com – çalışma kuralları

Çalışma dili Türkçedir; commit mesajları ve raporlar Türkçe yazılır.

## Yapı
- Next.js 16 (App Router) + React 19, veritabanı yok. GitHub `emreatalar-hue/-sublueizmir` → Easypanel (`batipro` projesi, `sublueizmir` servisi). Easypanel'de Auto Deploy **kapalıdır**.
- Yayın akışı: `main`'e gönderim → GitHub Actions **"Yayınla"** (`.github/workflows/yayinla.yml`: güvenlik denetimi, `npm test`, `test:browser`, `build`, canlı sunucu ve 1024 MB Docker denemesi) → hepsi geçerse Easypanel deploy webhook'u (`EASYPANEL_DEPLOY_URL`) tetiklenir ve Easypanel `main`'i derleyip yayınlar. Test düşerse yayın olmaz, site önceki hâliyle kalır.
- İçerikte henüz yerelleştirilmemiş dış görsel varsa Yayınla o gönderimde test/yayını atlar; **"Görseller"** iş akışı (`gorseller.yml`) görselleri `public/img`'ye alıp kaydeder ve Yayınla'yı yeniden başlatır. Bot gönderimleri (Görseller, Güvenlik güncellemesi) Yayınla'yı `gh workflow run` ile başlatır.
- Gönderim tek başına "yayında" demek değildir: yayın, ilgili Yayınla çalışması yeşil bittikten ve Easypanel derlemesi tamamlandıktan sonra gerçekleşir.

## Site kuralları (Emre'nin kararları)
- Satın al düğmeleri sualtiscooter.com'daki eşleşen ürüne gider; fiyat/stok oradan canlı gelir, elle fiyat yazılmaz.
- Site Batı Teknoloji Elektronik Ticaret Ltd. Şti. (Erke Marine İzmir bayisi) tarafından işletilir; servis bağlantısı erkemarine.com/iletisim. WhatsApp: +90 532 171 48 64.
- Instagram hesabı @sublueturkey'dir (@sublue.global değil).
- Hafta içi 14:00'ten önceki siparişler aynı gün kargolanır. Şirket ETBİS kayıtlıdır.
- Tüm görseller kendi sunucuda (`public/img`) barındırılır; sayfada dış görsele bağlantı verilmez. İçeriğe görselin kaynak adresi yazılır, Görseller iş akışı (`scripts/gorselleri-cek.mjs`) onu yerelleştirir; `node scripts/gorselleri-cek.mjs --kontrol` eksik görsel olup olmadığını gösterir.
- SEO önceliklidir; eski adreslerden 301 yönlendirmeler korunur.
- Dış kaynaktan yeni yorum eklenmez (Emre'nin kararı, 2026-12-28); `content/yorumlar.json` içindeki mevcut yorumlar kalır, değiştirilmez (test dondurur). Yorumlarda "doğrulanmış" ibaresi kullanılmaz, kaynak yazılır.
- MERSİS, KEP ve meslek odası `content/site.json` → `contact` alanındadır; boşken künyede görünmez (Emre'den bekleniyor).

<!-- EKIP-MODU:BASLANGIC -->
## Ekip modu (Emre'nin kalıcı kuralı)

Bu depodaki her iş aşağıdaki zincirle yapılır. Ana oturum **şef ajandır**; alt ajanlar `.claude/agents/` altındadır.

1. **Şef:** İşin boyutunu belirler. Küçük iş (tek metin, tek düzeltme) → PM atlanır. Büyük iş (birden çok sayfa, yeni bölüm, yeniden tasarım, veri/entegrasyon) → tam zincir. Geri alınması zor kararlar Emre'ye sorulur.
2. **PM (`pm`):** Görevleri, sorumlu uzmanı, ölçülebilir kabul kriterlerini ve paralel çalışabilecek işleri çıkarır.
3. **Uzmanlar:** `gelistirici` (kod, veri, yönlendirme), `icerik-seo` (metin, SEO, çeviri), `tasarim` (düzen, görsel, mobil). Birbirinden bağımsız görevler paralel yürütülür. Uzmanlar yayınlamaz.
4. **Kontrol (`kontrol`), zorunlu:** İşi yapan ajandan ayrı, onun çalışmasını görmemiş taze bir ajan; yalnız talep, kabul kriterleri ve değişiklik verilir. **ONAY** ya da **RET + gerekçe** döner. RET → uzmana geri, düzelt, yeni bir kontrol ajanıyla tekrar. En çok 3 tur; geçmezse Emre'ye bildirilir.
   - **İçerik ve ekran kontrolü (`icerik-ekran`), zorunlu:** ziyaretçiye görünen her değişiklikte `kontrol` ajanından ayrı, taze bir ajan daha çalışır: yazım, doğruluk, tutarlılık ve 320–1920 px görünüm. Yayın için iki ajanın da ONAY'ı gerekir.
5. **Yayın:** Yalnız ONAY alan değişiklik `main`'e gönderilir. Gönderimden önce depo kontrolü: `npm ci && npm test && npm run build` (gerekirse `npm run test:render`, `npm run test:browser`). Gönderim yayını doğrudan başlatmaz: Yayınla iş akışı testleri geçerse Easypanel webhook'unu tetikler. "Yayında" demeden önce doğrula: `gh run list --workflow=yayinla.yml --branch main --limit 3` ile gönderilen commit'in Yayınla çalışmasının **yeşil (success)** bittiğini (test/deploy işleri atlanmadan; görsel bekleme varsa Görseller'in başlattığı sonraki çalışmayı bekle) ve ardından canlı adresin `curl -s -o /dev/null -w '%{http_code}' https://sublueizmir.com/<değişen-sayfa>` ile **200** döndüğünü gör. Kırmızıysa `gh run view <id> --log-failed` ile sebebi bul, düzelt.
6. **Kapanış:** Emre'ye kısa özet: ne değişti, kontrol sonucu, yayında mı. "Yayında" yalnız 5. maddedeki doğrulama (Yayınla yeşil + canlı adres 200) yapıldıysa yazılır; yapılamadıysa "gönderildi, yayın doğrulanmadı" denir ve nedeni belirtilir.

Her ajan sıfırdan başlar: ona bu dosyadaki site kurallarını ve görevi eksiksiz ama öz ver. Kontrol aşaması hiçbir zaman atlanmaz.

Küçük düzeltme yetkisi (Emre'nin kararı, 2026-12-24): yazım hatası, kırık bağlantı ve görünüm hatası (taşma, üst üste binme, okunmayan yazı) düzeltmeleri, `kontrol` ve `icerik-ekran` ajanlarının ikisi de ONAY verirse Emre'ye sorulmadan yayınlanır ve raporda bildirilir. Şunlar bu yetkinin dışındadır, her zaman Emre'ye sorulur: fiyat, stok mantığı, ödeme, kargo, yasal metin, içerik/ürün/sayfa silme, güvenlik ayarı, üyelik ve erişim kuralları, yeni özellik, tasarım değişikliği. Emin olunamayan her şey sorulur.
<!-- EKIP-MODU:BITIS -->
