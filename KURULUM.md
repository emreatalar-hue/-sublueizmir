# Kurulum ve yayın

## 1. Sunucu gereksinimleri

- **VPS (önerilen):** Ubuntu 22.04/24.04, 1 vCPU, **2 GB RAM** (Next.js sunucusu ~150–250 MB kullanır). Node.js 22 veya 24 LTS (Node 20 Nisan 2026'da desteğini yitirdi), PM2 veya systemd, Caddy veya nginx.
- Paylaşımlı hosting önerilmez: Next.js sürekli çalışan bir Node.js süreci ister.

Veritabanı gerekmez. Disk ihtiyacı ~400 MB'dır (`node_modules` dahil). Derleme GitHub'da yapılır; sunucuda `npm` çalıştırmak gerekmez. Uygulama yalnızca `127.0.0.1:3000` adresini dinler; dışarıya Caddy/nginx üzerinden açılır.

## 2. Sunucuyu hazırlama (bir kez)

> **İşlemci:** Derleme GitHub'da x86-64 (AMD64) üzerinde yapılır. Sunucu da **x86-64** olmalı (`uname -m` → `x86_64`). ARM sunucuda (`aarch64`) yüklenen dosyalar çalışmaz; bu durumda bana yazın, iş akışını sunucuda derleyecek şekilde değiştiririm.

```bash
# ayrı, yetkisiz kullanıcı ve uygulama klasörü
sudo adduser --disabled-password --gecos "" sublue
sudo mkdir -p /srv/sublueizmir/data && sudo chown -R sublue: /srv/sublueizmir

# Node.js 22 LTS ve PM2
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs rsync
sudo npm i -g pm2
sudo env PATH=$PATH pm2 startup systemd -u sublue --hp /home/sublue   # sunucu yeniden başlarsa site de açılır
```

**Dağıtım anahtarı** (yalnızca GitHub'ın sunucuya dosya yüklemesi için):

```bash
ssh-keygen -t ed25519 -f deploy_key -N "" -C github-yayin      # kendi bilgisayarınızda
# deploy_key.pub içeriğini sunucuda /home/sublue/.ssh/authorized_keys dosyasına ekleyin:
sudo -u sublue mkdir -p /home/sublue/.ssh && sudo -u sublue nano /home/sublue/.ssh/authorized_keys
sudo chmod 700 /home/sublue/.ssh && sudo chmod 600 /home/sublue/.ssh/authorized_keys
```

**HTTPS (Caddy, en kolayı):** `sudo apt install caddy`, ardından `deploy/Caddyfile` içeriğini `/etc/caddy/Caddyfile` dosyasına yazıp `sudo systemctl reload caddy`. SSL sertifikası otomatik alınır ve yenilenir; www adresi tek adrese yönlenir. nginx tercih ederseniz `deploy/nginx.conf` ve certbot kullanın.

**Güvenlik duvarı:** `sudo ufw allow OpenSSH && sudo ufw allow 80,443/tcp && sudo ufw enable`. 3000 portu dışarıya kapalı kalır.

**DNS:** `sublueizmir.com` ve `www.sublueizmir.com` için A kaydı sunucu IP'sine (Caddy sertifikayı DNS yönlendikten sonra alabilir).

## 3. GitHub ile otomatik yayın

1. Kodu **private** bir GitHub deposuna yükleyin (`main` dalı). Yazılımcınız önce bilgisayarında `npm install` çalıştırıp oluşan `package-lock.json` dosyasını da depoya eklesin; böylece her yayında birebir aynı sürümler kurulur.
2. GitHub → Settings → Secrets and variables → Actions → **Secrets**:

| Secret | Değer |
|---|---|
| `SSH_HOST` | Sunucu IP'si |
| `SSH_USER` | `sublue` |
| `SSH_KEY` | `deploy_key` dosyasının (özel anahtar) tüm içeriği |
| `SSH_KNOWN_HOSTS` | Kendi bilgisayarınızda `ssh-keyscan SUNUCU_IP` çıktısı |
| `APP_DIR` | `/srv/sublueizmir` |

   İsteğe bağlı **Variables**: `GA_ID` (Google Analytics ölçüm kimliği, `G-XXXXXXX`).
3. Actions sekmesinde **Yayınla** iş akışını çalıştırın (veya `main`'e bir gönderim yapın). İş akışı:
   - bağımlılıkları kurar, güvenlik denetimi (`npm audit`) yapar,
   - tüm testleri çalıştırır (içerik denetimi, sunucu/API, Chromium + Firefox + WebKit/Safari tarayıcı testleri),
   - `next build` ile derler, dosyaları sunucuya yükler, uygulamayı PM2 ile başlatır/kesintisiz yeniler ve `/saglik` ile doğrular.
   Herhangi bir adım başarısız olursa yayın durur, site önceki hâliyle çalışmaya devam eder.
4. **İlk yayından sonra bir kez** sunucuda ayarları girin:

```bash
sudo -u sublue -i
cd /srv/sublueizmir
cp .env.ornek .env && nano .env       # SUBLUE_KEY, SMTP_*, MAIL_TO
chmod 600 .env
pm2 restart sublueizmir --update-env && pm2 save
```

Sunucudaki `.env` ve `data/` klasörüne yayınlar dokunmaz.

**GitHub güvenliği:**
- Depo **private**, tüm hesaplarda iki adımlı doğrulama açık olsun.
- Otomatik içerik görevleri (`OTOMASYON.md`) değişiklikleri **doğrudan `main`'e** gönderir; bu yüzden `main` için "pull request zorunlu" kuralı **açmayın**. Koruma, yayından önce çalışan testlerdir.
- "production" ortamında "Required reviewers" açarsanız her yayın (otomatik içerikler dahil) sizin onayınızı bekler; doğrudan yayın istediğiniz için kapalı bırakın.
- `.github/dependabot.yml` sayesinde Next.js/React güvenlik güncellemeleri her pazartesi öneri olarak gelir. GitHub → Settings → Code security bölümünde **Dependabot alerts** ve **security updates** açık olsun; testlerden geçen öneriyi birleştirin.

## 4. Kontrol

İlk yayından önce yazılımcınız bir kez kendi bilgisayarında şunları çalıştırmalı: `npm install`, `npm test`, `npm run build`, `npm start`. Ardından http://localhost:3000 adresinde siteyi açıp kontrol etmeli. (Bu ortamda `next build` çalıştırılamadı; sayfalar ve API, Next.js'in sözleşmesini taklit eden test düzeneğinde gerçek React 19 ile doğrulandı.)

Yayından sonra:

- `https://sublueizmir.com/saglik` → `{"ok":true}`
- `https://sublueizmir.com/api/fiyat?durum=SUBLUE_KEY` → "Ürün sayısı: 16 / 16", "Hatalar: yok"
- `https://sublueizmir.com/api/gorsel?kontrol=SUBLUE_KEY` → görsel kontrolü çalışır, "Gizlenen (kırık): 0"
- `https://sublueizmir.com/urunler/vapor.html` → `/urunler/vapor` adresine yönlenmeli (eski adresler)
- `https://www.sublueizmir.com` → `https://sublueizmir.com` adresine yönlenmeli
- Bir ürün sayfasında "Stoğa girince haber ver" formunu doldurun → `data/talepler.csv` dosyasına kayıt düşmeli ve e-posta gelmeli.

## 5. Bakım

- **Talepler:** `data/talepler.csv` (Excel'de açılır; `;` ayraçlı). KVKK gereği talepler en geç 12 ay içinde silinmelidir.
- **Kayıtlar:** `data/sunucu.log`, `data/sunucu-hata.log` (`pm2 logs sublueizmir`).
- **SMTP tanımlı değilse** e-postalar `data/giden-posta.log` dosyasına yazılır.
- **Yedek:** `data/` klasörünü düzenli yedekleyin. Kodun yedeği zaten GitHub'dadır.
- **Güncellemeler:** `sudo apt upgrade` ile sistem paketlerini ve Node.js LTS sürümünü güncel tutun. Next.js/React güvenlik güncellemeleri Dependabot ile öneri olarak gelir (3. bölüm). Proje Next.js 15.5 (Maintenance LTS) kullanır; bu sürüm hattının desteği bittiğinde Next.js 16'ya geçiş gerekecek (`middleware.js` → `proxy.js` gibi küçük değişiklikler).
- **Google Analytics:** GitHub "Variables" → `GA_ID` (veya `content/site.json` → `gaId`) alanına `G-XXXXXXX` yazın ve yeniden yayınlayın. Analitik yalnızca ziyaretçi çerezleri kabul ederse yüklenir.
- **Çalışma süresi izleme:** UptimeRobot gibi bir servise `https://sublueizmir.com/saglik` adresini ekleyin.
