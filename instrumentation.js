// Next.js sunucusu açılınca bir kez çalışır: fiyatları arka planda 30 dakikada bir yeniler (cron gerekmez).
export async function register() {
  // yalnızca çalışan sunucuda (derleme sırasında değil)
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NEXT_PHASE !== 'phase-production-build') {
    const { startPriceTimer } = await import('./lib/sunucu.js');
    startPriceTimer();
  }
}
