# sublueizmir.com – çalışma kuralları

Çalışma dili Türkçedir; commit mesajları ve raporlar Türkçe yazılır.

## Yapı
- Next.js 15 (App Router) + React 19, veritabanı yok. GitHub `emreatalar-hue/-sublueizmir` → Easypanel (`batipro` projesi, `sublueizmir` servisi, otomatik dağıtım).
- `main`'e her gönderim otomatik olarak yayına çıkar.

## Site kuralları (Emre'nin kararları)
- Satın al düğmeleri sualtiscooter.com'daki eşleşen ürüne gider; fiyat/stok oradan canlı gelir, elle fiyat yazılmaz.
- Site Batı Teknoloji Elektronik Ticaret Ltd. Şti. (Erke Marine İzmir bayisi) tarafından işletilir; servis bağlantısı erkemarine.com/iletisim. WhatsApp: +90 532 171 48 64.
- Instagram hesabı @sublueturkey'dir (@sublue.global değil).
- Hafta içi 14:00'ten önceki siparişler aynı gün kargolanır. Şirket ETBİS kayıtlıdır.
- Tüm görseller kendi sunucuda barındırılır; dış görsele bağlantı verilmez.
- SEO önceliklidir; eski adreslerden 301 yönlendirmeler korunur.

<!-- EKIP-MODU:BASLANGIC -->
## Ekip modu (Emre'nin kalıcı kuralı)

Bu depodaki her iş aşağıdaki zincirle yapılır. Ana oturum **şef ajandır**; alt ajanlar `.claude/agents/` altındadır.

1. **Şef:** İşin boyutunu belirler. Küçük iş (tek metin, tek düzeltme) → PM atlanır. Büyük iş (birden çok sayfa, yeni bölüm, yeniden tasarım, veri/entegrasyon) → tam zincir. Geri alınması zor kararlar Emre'ye sorulur.
2. **PM (`pm`):** Görevleri, sorumlu uzmanı, ölçülebilir kabul kriterlerini ve paralel çalışabilecek işleri çıkarır.
3. **Uzmanlar:** `gelistirici` (kod, veri, yönlendirme), `icerik-seo` (metin, SEO, çeviri), `tasarim` (düzen, görsel, mobil). Birbirinden bağımsız görevler paralel yürütülür. Uzmanlar yayınlamaz.
4. **Kontrol (`kontrol`), zorunlu:** İşi yapan ajandan ayrı, onun çalışmasını görmemiş taze bir ajan; yalnız talep, kabul kriterleri ve değişiklik verilir. **ONAY** ya da **RET + gerekçe** döner. RET → uzmana geri, düzelt, yeni bir kontrol ajanıyla tekrar. En çok 3 tur; geçmezse Emre'ye bildirilir.
5. **Yayın:** Yalnız ONAY alan değişiklik `main`'e gönderilir (her push otomatik yayına çıkar). Gönderimden önce depo kontrolü: `npm ci && npm test && npm run build` (gerekirse `npm run test:render`, `npm run test:browser`).
6. **Kapanış:** Emre'ye kısa özet: ne değişti, kontrol sonucu, yayında mı.

Her ajan sıfırdan başlar: ona bu dosyadaki site kurallarını ve görevi eksiksiz ama öz ver. Kontrol aşaması hiçbir zaman atlanmaz.
<!-- EKIP-MODU:BITIS -->
