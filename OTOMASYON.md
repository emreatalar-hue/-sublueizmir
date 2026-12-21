# Otomatik içerik görevleri — yönerge

Bu dosya, sublueizmir.com'u düzenli güncelleyen otomatik görevlerin (Claude zamanlanmış görevleri) uyduğu kurallardır.
Görev her çalıştığında **önce bu dosyayı baştan sona okur**. Kuralları değiştirmek için yalnızca bu dosyayı düzenleyin.

Değişiklikler **doğrudan yayına girer**: `main` dalına gönderilen her değişiklik GitHub Actions'ta test edilir ve testler geçerse sunucuya yüklenir. `tests/icerik.test.js` bu dosyadaki kuralların çoğunu otomatik denetler; testler geçmezse **hiçbir şey yayına girmez** ve site eski hâliyle çalışır.

---

## Genel kurallar (her görev için)

1. **Doğruluk her şeyden önce gelir.** Teknik değer, fiyat, garanti süresi, hız, derinlik ya da süre yalnızca `content/urunler.json` içindeki verilerden veya SUBLUE'nun resmi kaynaklarından (sublue.com, store.sublue.com, kullanım kılavuzları) alınır. Emin olmadığın bilgiyi yazma.
2. **Asla uydurma:** yorum, alıntı, müşteri hikâyesi, istatistik, ödül, test sonucu.
3. **Fiyatlara dokunma.** Fiyat ve stok otomatik güncellenir (`lib/fiyat.js`).
4. **Dokunulmayacak yerler:** `.env*`, `data/`, `Dockerfile`, `docker-entrypoint.sh`, `.github/`, `lib/`, `app/`, `components/`, `public/`, `tests/`, `package*.json`. Görevler yalnızca `content/` klasörünü değiştirir.
5. **Dil:** sade, akıcı, doğru Türkçe; "siz" hitabı. Okur hem öğrenmeli hem markaya güvenmeli. Abartılı reklam dili ("muhteşem", "kaçırmayın!!!") kullanma.
6. **Yayından önce:** `npm install` (ilk kez) → `npm test`. Testler geçmeden **gönderme (push)**. Test düşerse sebebini düzelt; düzeltemiyorsan o değişikliği geri al ve kalanları gönder.
7. **Commit mesajı** Türkçe ve açıklayıcı olsun, ör. `Rehber: Teknede scooter güvenliği yazısı eklendi` veya `İçerik: Vapor'a 2 YouTube videosu, Mix'e 1 Instagram gönderisi`.
8. Yeni bir şey yoksa **commit atma**; yalnızca "yeni içerik yok" raporu ver.
9. Görev sonunda kısa bir rapor yaz: ne eklendi, hangi kaynaktan, neler atlandı ve neden.
10. **Yazım kuralları:** hız birimi "km/sa" (saatte kilometre) veya "m/s"; "km/s" yazma. Ek getirirken okunuşa göre: "saatte 10 km'ye kadar". "Pompa-jet", "Wi-Fi", "hâlinde", "hafta içi" yazımları.
11. **Kargo ifadesi:** "aynı gün kargo" yalnızca "hafta içi 14.00'e kadar verilen siparişler" koşuluyla yazılır. Garanti: "garanti belgeli, 2 yıl yasal garanti" (ayrıcalık gibi sunma). Üstü çizili eski fiyat veya "%X indirim" yazma.
12. **Görseller:** içeriğe yalnızca görselin kaynak adresini (store.sublue.com / Shopify CDN) yaz. Görseller gönderimden sonra "Görseller" iş akışıyla otomatik olarak kendi sunucumuza (`public/img`) alınır; `public/` klasörüne elle dosya koyma.
13. **Kategori sayfaları** (`content/kategoriler.json`: /su-alti-scooter, /havuz-robotu, /su-alti-goruntuleme, /izmir-su-alti-scooter): yeni rehber yazısı bir kategoriye uyuyorsa o sayfanın `guides` listesine ekle. Kaldırılan/birleştirilen eski rehber adresleri `content/yonlendirmeler.json` içinde; bu adreslerle yeni yazı açma.

---

## Görev A — 2 günde bir rehber yazısı

**Amaç:** su altı scooter'ı ve havuz robotu almayı düşünenlere ve sahiplerine gerçekten yararlı, Google'da aranan sorulara cevap veren bir yazı.

### sublue.com.tr ile çakışma yasağı (Emre'nin kararı, 15.12.2026)
sublue.com.tr'de her gün blog yazısı yazan ayrı bir otomatik görev var ve aynı yazı şablonunu kullanıyor. İki site aynı konuyu, aynı biçimde yazarsa birbirinin aramadaki yerini yer. Bu yüzden:
- **Her çalışmada önce** `curl -s https://sublue.com.tr/blog/` ile oradaki yazı başlıklarını çıkar. Orada yazılmış bir konuyu veya **aynı arama niyetine** cevap veren bir konuyu (ör. "scooter hızı ne anlama gelir" ↔ "m/s ve km/sa farkı") yazma. Sayfa açılmazsa bunu raporda belirt ve yalnızca yerel açılı (aşağıdaki a) bir konu seç.
- **Açı zorunlu:** her yazı şu üçünden en az birine dayanmalı; genel "X nedir / X rehberi / tüm modeller karşılaştırması" yazısı yazılmaz:
  a) **İzmir ve Ege yerel bağlamı:** belirli ilçe/koy, imbat ve deniz durumu, mevsim, tekne/marina, İzmir'den servis ve teslim süreci;
  b) **belirli bir model veya model ikilisinin sahibi için** derin, uygulamalı bilgi (ör. tek bir modelin bakım, aksesuar, ayar ya da kullanım ayrıntıları);
  c) **belirli bir kullanıcı senaryosu** (tekne sahibi, serbest dalışçı, çocuklu aile, fotoğrafçı, villa havuzu sahibi).
- **Biçim sublue.com.tr'den farklı olmalı:**
  - Başlık "Rehber" ya da "Rehberi" sözcüğüyle bitmez; "… Nedir?" ve "… Ne Anlama Gelir?" kalıplarını kullanmaz. Başlığın ilk 4 sözcüğü sublue.com.tr'deki hiçbir başlığın ilk 4 sözcüğüyle aynı olamaz (büyük/küçük harf ve noktalama dikkate alınmaz).
  - `<h2>` ara başlıklarının yarıdan fazlası, okurun gerçekten sorduğu bir **soru** olarak yazılır ve "?" ile biter ("Navbow'u teknede nereye bağlamalıyım?"). "İzmir'den notlar" bölümü bu sayıma girmez.
  - Gövdede en az bir **uygulamalı bölüm** bulunur: numaralı adım listesi (`<ol>`), kontrol listesi ya da "şu durumdaysanız → şunu yapın" senaryo tablosu.
  - Son `<h2>` her zaman kısa bir **"İzmir'den notlar"** bölümüdür: bu konunun İzmir/Ege'deki karşılığı veya bayiyle (servis, teslim, WhatsApp) ilgili pratik bilgi. Aşağıdaki "Yazının biçimi" bölümündeki tek cümlelik kapanış bu bölümün son cümlesidir.
  - sublue.com.tr yazısıyla aynı ara başlık sırası veya aynı tablo kurgusu kullanılmaz.

### Konu seçimi
- **Öncelik:** yukarıdaki sublue.com.tr çakışma yasağı ve açı kuralı, aşağıdaki konu havuzundan önce gelir. Havuzdaki bir madde sublue.com.tr'de yazılmışsa veya (a)/(b)/(c) açılarından birine oturtulamıyorsa o madde atlanır.
- `content/rehber/_sira.json` ve mevcut yazıların başlıklarını oku; **aynı konuyu tekrar yazma**. Var olan bir yazıyı yeniden yazmak yerine yeni bir açı bul.
- Aşağıdaki listeden henüz yazılmamış olanlardan başla. Liste bitince insanların gerçekten aradığı soruları web aramasıyla bul ("su altı scooter …", "sea scooter …", "havuz robotu …").
- Mevsime uygunluk: Kasım–Mart arası bakım, depolama, seyahat ve satın alma planlaması; Nisan–Ekim arası kullanım, güvenlik ve tatil.

**Konu havuzu** (her madde bir açıya bağlı; 15.12.2026'da sublue.com.tr ile ya da sitedeki mevcut yazılarla örtüşen maddeler çıkarıldı): Navbow+'ta pusula, derinlik ve sıcaklık sensörleriyle yön bulma ve alarm ayarları (b) · BN Pro'da GeoGuru™ haritalama: ilk çalıştırma, rota ve tuzlu su karşı ağırlığı (b) · H1+ ile çekimde derinlik/sıcaklık verisi ve renk düzeltmesini ayar ayar kullanmak (b) · Yazlık ya da villa kiraya verenler için: misafirlere scooter ve havuz robotu teslim ederken kullanım kuralları ve teslim kontrol listesi (c).
- Konu havuzu bitince yeni konu web aramasıyla bulunur ve iki engel birlikte kontrol edilir: (1) sublue.com.tr'de aynı konu ya da arama niyeti yok; (2) sitemizdeki mevcut bir yazının bir ara başlığı (`<h2>`) veya `content/yonlendirmeler.json` içindeki birleştirilmiş bir eski adres aynı soruya zaten cevap vermiyor. Mevcut bir bölümü genişletmek yeni yazı sayılmaz.

### Yazının biçimi
- Dosya: `content/rehber/<slug>.html` (slug: küçük harf, Türkçe karaktersiz, tireli; ör. `kisin-scooter-saklama`).
- En üstte ön bilgi:
```html
<!--
{
 "title": "Başlık (20–95 karakter, aranan ifadeyi içersin)",
 "desc": "Arama sonuçlarında görünecek açıklama (80–220 karakter)",
 "cat": "marka | baslangic | guvenlik | teknik | deneyim | havuz | satin | doga",
 "mins": 7,
 "img": "https://cdn.shopify.com/s/files/1/0036/9203/6214/files/<dosya>.jpg?width=1600",
 "related": ["vapor", "navbow"],
 "videos": ["YouTubeID"],
 "date": "YYYY-AA-GG (bugünün tarihi, İstanbul saatiyle)"
}
-->
```
- `img`: store.sublue.com'daki resmi fotoğraflardan konuya uyan, üzerinde yazı ya da kampanya etiketi olmayan, en az 1600 px genişliğinde bir fotoğraf.
- `videos`: yalnızca ürünlerin `videos` listesinde zaten bulunan video kimlikleri (yeni video önce Görev B kurallarıyla ürüne eklenir).
- Gövde: **900–1400 kelime**. Başta `<p class="lede">…</p>` özet paragrafı, en az **4 adet `<h2>`** ara başlık, kısa paragraflar, gerektiğinde `<ul>`, `<ol>` ve `<table>`. Önemli uyarılar için `<div class="tip"><b>İpucu:</b> …</div>`.
- İç bağlantılar: ürünlere `../urunler/<slug>.html`, diğer rehberlere `<slug>.html` (bunlar otomatik olarak temiz adreslere çevrilir). En az 2 ürün ve 1 rehber bağlantısı ver.
- Yasak: `<h1>`, `<script>`, `<iframe>`, `<style>`, `<form>`, satır içi olay öznitelikleri, yer tutucular ("[ürün adı]", "lorem ipsum").
- Sona, okuru ilgili ürün sayfasına ya da WhatsApp'a yönlendiren tek cümlelik bir kapanış yaz (bağlantı vermeden de olabilir).
- Dış kaynaktan bilgi aldıysan (ör. IATA kuralı) metinde kaynağı adıyla an ve bağlantı ver.

### Kayıt
- `content/rehber/_sira.json` → `order` listesinin **en başına** yeni slug'ı ekle (rehber merkezinde en yeni yazı en üstte görünür; ana sayfa da en yeni 3 yazıyı gösterir).
- İstersen `content/seo.json` → `pages` içine `"rehber/<slug>.html": {"title": "… (≤60 karakter)", "desc": "… (110–158 karakter)"}` ekle.

---

## Görev B — yeni fotoğraf, YouTube, Instagram ve kullanıcı yorumları

Sırayla dört kaynağa bak; her biri için yalnızca **gerçekten yeni ve uygun** olanı ekle.

### 1. Fotoğraflar
- Kaynak: **store.sublue.com/products.json** (resmi küresel mağaza; ürün eşlemesi `content/urunler.json` → `storeHandle`). Site ayrıca günlük olarak yeni fotoğrafları kendisi tespit edip e-postayla bildirir (`/api/gorsel?durum=ANAHTAR`).
- Uygun fotoğraf: en az 1200 px (tercihen ≥2000), net, ürünü doğru gösteren, **üzerinde yazı, infografik, "FREE"/kampanya etiketi, başka marka logosu olmayan**.
- `imgs` listesine yalnızca dosya adını ekle (ör. `DSC01234.jpg`); başka bir siteden geliyorsa tam https adresi. Sıra: önce stüdyo/ürün çekimleri, sonra kullanım fotoğrafları. Ürün başına **en fazla 16** fotoğraf; doluysa en zayıfını çıkararak değiştir.
- Bir ürünün fotoğrafı sitede gizlendiyse (rapor "kırık" diyorsa) listeden çıkar ve yerine yenisini koy.

### 2. YouTube
- Her ürün için yeni videoları ara: "SUBLUE <model>", "SUBLUE <model> inceleme", Türkçe kanallar öncelikli (Erke Marine, Sailing Mia vb.), sonra SUBLUE'nun resmi kanalı ve tanınmış inceleme kanalları.
- Uygun video: ürünü gerçekten gösteren, en az 30 saniye, reklam/şikâyet/alakasız içerik olmayan, gömülmeye açık. Varlığını `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json` ile doğrula.
- Biçim: `["<11 karakter ID>", "<videonun gerçek başlığı>", "<kanal adı>", "<süre m:ss>"]`. Türkçe videoları listenin başına koy. Ürün başına **en fazla 20**.

### 3. Instagram
- Kaynak: **@sublueturkey** (Sublue Türkiye) gönderi ve reel'leri; yoksa @sublue.global.
- Gönderinin hangi ürünü gösterdiğini açıklamasından/görselinden belirle; genel gönderiler `instagramGeneral` listesine.
- Biçim: `https://www.instagram.com/sublueturkey/reel/<KOD>/` veya `/p/<KOD>/` (sondaki `/` dahil). En yeni gönderi listenin başına; ürün başına **en fazla 8** (fazlası en eskiden silinir).
- Instagram erişime izin vermezse bu adımı atla ve raporda belirt.

### 4. Kullanıcı yorumları (ürün sayfalarında gösterilir)
- **Yalnızca gerçek, herkese açık ve kaynağı gösterilebilen yorumlar.** İzinli kaynaklar: sualtiscooter.com ürün sayfaları, store.sublue.com ürün yorumları, Google (Batı Teknoloji / Sublue İzmir işletme yorumları), Trendyol, Hepsiburada, Amazon, YouTube ve Instagram yorumları.
- Yorum metni **değiştirilmeden** alınır (yazım hatası düzeltilmez, kısaltılmaz; çok uzunsa o yorum alınmaz). Yabancı dildeki yorum Türkçeye sadık şekilde çevrilir; `ceviri` alanına dil kodu (`en`), `orijinal` alanına özgün metin yazılır.
- Kişi adı gizlilik için **ad + soyadın baş harfi** biçiminde yazılır ("Mehmet K."); yalnızca kullanıcı adı varsa o yazılır.
- Olumsuz yorumlar da gerçekse **ayıklanmaz**; seçici davranmak güveni zedeler. Hakaret, kişisel bilgi (telefon, adres), reklam/spam içeren yorumlar alınmaz.
- Ürünü henüz kullanmadan yazılmış yorumlar **eklenmez**: yalnız yorumcunun ürünü henüz kullanmadığını açıkça yazdığı ya da ürünün henüz eline ulaşmadığını veya yalnız beklentisini dile getirdiği yorumlar ("henüz kullanmadım", "gelmedi", "sabırsızlanıyorum", "deneyeceğim", "harika görünüyor ama denemedim" gibi). Kullanmadığını ya da ürünün gelmediğini belirtmeyen kargo, paketleme veya hediye yorumları bu kapsamda değildir. Daha önce eklenmişse silinmez, `"kullanilmadan": true` ile işaretlenir; sayfada gösterilmez, ortalama puana ve yorum sayısına katılmaz.
- Biçim (`content/yorumlar.json` → `yorumlar` → `<ürün slug>`):
```json
{ "ad": "Mehmet K.", "puan": 5, "metin": "…", "tarih": "2026-11-20", "kaynak": "sualtiscooter.com", "url": "https://www.sualtiscooter.com/…" }
```
  `kaynak` şu adlardan biri olmalı: `sualtiscooter.com`, `store.sublue.com`, `Google`, `Trendyol`, `Hepsiburada`, `Amazon`, `YouTube`, `Instagram`; `url` o siteye ait olmalı. Puan verilmemiş yorumlar (YouTube/Instagram) alınmaz.
- Daha önce eklenmiş yorumu tekrar ekleme. Ürün başına sayfada en yeni 12 yorum görünür.
- Bu yorumlar için Google'a "yıldız" yapılandırılmış verisi eklenmez (başka sitelerden alınan yorumlarda Google kurallarına aykırıdır).

---

## Faydalı adresler
- Görsel bakım raporu: `https://sublueizmir.com/api/gorsel?durum=SUBLUE_KEY`
- Fiyat raporu: `https://sublueizmir.com/api/fiyat?durum=SUBLUE_KEY`
- Resmi mağaza ürün listesi: `https://store.sublue.com/products.json?limit=250`
