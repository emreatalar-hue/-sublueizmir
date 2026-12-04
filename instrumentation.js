// Next.js sunucusu açılınca bir kez çalışır: fiyatları arka planda 30 dakikada bir yeniler (cron gerekmez).
// Buradaki hiçbir hata siteyi durdurmamalı: yakalanır ve kayda yazılır.
export async function register() {
  // yalnızca çalışan sunucuda (derleme sırasında değil)
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.NEXT_PHASE === 'phase-production-build') return;
  try {
    const { startPriceTimer } = await import('./lib/sunucu.js');
    startPriceTimer();
  } catch (e) {
    console.error(new Date().toISOString(), 'UYARI: arka plan görevleri başlatılamadı, site çalışmaya devam ediyor:', e && e.stack ? e.stack : e);
  }
}
