# Kurulum ve yayın

## 1. Sunucu gereksinimleri

- **VPS (önerilen):** Ubuntu 22.04/24.04, 1 vCPU, **2 GB RAM** (Next.js sunucusu ~150–250 MB kullanır). Node.js 20 veya 22 LTS, PM2 veya systemd, Caddy veya nginx.
- Paylaşımlı hosting önerilmez: Next.js sürekli çalışan bir Node.js süreci ister.

Veritabanı gerekmez. Disk ihtiyacı ~400 MB'dır (`node_modules` dahil). Derleme GitHub'da yapılır; sunucuda `npm` çalıştırmak gerekmez. Uygulama yalnızca `127.0.0.1:3000` adresini dinler; dışarıya Caddy/nginx üzerinden açılır.

## 2. İlk kurulum (VPS)

```bash
# ayrı, yetkisiz kullanıcı
sudo adduser --disabled-password sublue
sudo mkdir -p /srv/sublueizmir && sudo chown sublue: /srv/sublueizmir

# Node.js 22 LTS ve PM2
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt install -y nodejs
sudo npm i -g pm2

# kod: GitHub Actions ilk yayında derlenmiş dosyaları buraya yükler (bkz. 3. bölüm)
sudo -u sublue -i
cd /srv/sublueizmir
cp .env.ornek .env && nano .env       # SUBLUE_KEY, SMTP_*, MAIL_TO …
chmod 600 .env
mkdir -p data
pm2 start deploy/ecosystem.config.cjs && pm2 save
exit
sudo env PATH=$PATH pm2 startup systemd -u sublue --hp /home/sublue   # açılışta otomatik başlat
```

**HTTPS (Caddy, en kolayı):** `deploy/Caddyfile` dosyasını `/etc/caddy/Caddyfile` olarak kopyalayıp `sudo systemctl reload caddy` çalıştırın. SSL sertifikası otomatik alınır ve yenilenir. nginx tercih ederseniz `deploy/nginx.conf` ve certbot kullanın.

**Güvenlik duvarı:** `sudo ufw allow OpenSSH && sudo ufw allow 80,443/tcp && sudo ufw enable`. 3000 portu dışarıya kapalı kalır.

**DNS:** `sublueizmir.com` ve `www` için A kaydı sunucu IP'sine.

## 3. GitHub ile otomatik yayın

`.github/workflows/yayinla.yml` her gönderimde şunları yapar:

1. Bağımlılıkları kurar ve tüm testleri çalıştırır (Chromium, Firefox ve WebKit/Safari tarayıcı testleri dahil).
2. `next build` ile yayın derlemesini GitHub'da yapar.
3. Testler geçerse derlenmiş dosyaları SSH ile sunucuya yükler, uygulamayı kesintisiz yeniden başlatır (`pm2 reload`) ve `/saglik` ile doğrular.

İlk kez: yazılımcınız bilgisayarında `npm install` çalıştırıp oluşan `package-lock.json` dosyasını depoya eklemeli; böylece her yayında birebir aynı sürümler kurulur.

Sunucudaki `.env` ve `data/` klasörüne dokunulmaz.

GitHub → Settings → Secrets and variables → Actions bölümüne girilecek değerler:

| Secret | Değer |
|---|---|
| `SSH_HOST` | Sunucu IP'si |
| `SSH_USER` | `sublue` |
| `SSH_KEY` | Yalnızca bu iş için üretilmiş anahtar: `ssh-keygen -t ed25519 -f deploy_key -N ""`. Ortak anahtarı sunucuda `/home/sublue/.ssh/authorized_keys` dosyasına ekleyin, özel anahtarı (`deploy_key`) buraya yapıştırın |
| `SSH_KNOWN_HOSTS` | `ssh-keyscan SUNUCU_IP` çıktısı |
| `APP_DIR` | `/srv/sublueizmir` |

Önerilen GitHub ayarları:

- Depo **private** olsun ve tüm hesaplarda iki adımlı doğrulama açık olsun.
- **Branch protection:** `main` dalına doğrudan gönderim kapalı olsun; pull request ve test onayı zorunlu tutulsun.
- **Environment "production":** Yayından önce sizin onayınızı isteyen "Required reviewers" ayarı açılsın.

## 4. Kontrol

İlk yayından önce yazılımcınız bir kez kendi bilgisayarında şunları çalıştırmalı: `npm install`, `npm test`, `npm run build`, `npm start`. Ardından http://localhost:3000 adresinde siteyi açıp kontrol etmeli.

Yayından sonra:

- `https://sublueizmir.com/saglik` → `{"ok":true}`
- `https://sublueizmir.com/api/fiyat?durum=SUBLUE_KEY` → "Ürün sayısı: 16 / 16", "Hatalar: yok"
- Bir ürün sayfasında "Stoğa girince haber ver" formunu doldurun → `data/talepler.csv` dosyasına kayıt düşmeli ve e-posta gelmeli.

## 5. Bakım

- **Talepler:** `data/talepler.csv` (Excel'de açılır; `;` ayraçlı). KVKK gereği talepler en geç 12 ay içinde silinmelidir.
- **Kayıtlar:** `data/sunucu.log`, `data/sunucu-hata.log` (`pm2 logs sublueizmir`).
- **SMTP tanımlı değilse** e-postalar `data/giden-posta.log` dosyasına yazılır.
- **Yedek:** `data/` klasörünü düzenli yedekleyin. Kodun yedeği zaten GitHub'dadır.
- **Güncellemeler:** `sudo apt upgrade` ile sistem paketlerini ve Node.js LTS sürümünü güncel tutun. Next.js ve React güvenlik güncellemeleri için GitHub'da **Dependabot**'u açın (Settings → Code security → Dependabot alerts + security updates); gelen pull request testlerden geçerse birleştirin.
- **Google Analytics:** `content/site.json` → `gaId` alanına `G-XXXXXXX` yazın (veya `GA_ID` ortam değişkeni) (veya GitHub "Variables" → `GA_ID`) ve yeniden yayınlayın. Analitik yalnızca ziyaretçi çerezleri kabul ederse yüklenir.
- **Çalışma süresi izleme:** UptimeRobot gibi bir servise `https://sublueizmir.com/saglik` adresini ekleyin.
