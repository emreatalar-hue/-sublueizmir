import './globals.css';
import Script from 'next/script';
import { GA_ID, SITE } from '@/lib/site';

export const metadata = {
  metadataBase: new URL(SITE),
  icons: { icon: [{ url: '/assets/favicon.svg', type: 'image/svg+xml' }], apple: '/assets/icon-192.png' },
  manifest: '/manifest.webmanifest',
  // Google Search Console doğrulaması (isteğe bağlı; DNS ile doğrulandıysa gerekmez)
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION.trim() } } : {}),
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0b1622' };

// Analytics yalnızca çerez onayından sonra yüklenir (app.js); varsayılan onay durumu "reddedildi"
const HEAD_JS = `window.SCFG={ga:${JSON.stringify(GA_ID)},api:"/api/",pre:"/"};window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});`;

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <head>
        <script dangerouslySetInnerHTML={{ __html: HEAD_JS }} />
      </head>
      <body>
        {children}
        {/* Etkileşimler (menü, renk seçimi, canlı fiyat, form, çerez, arama…): sayfa hidrasyonundan sonra çalışır */}
        <Script src="/assets/app.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
