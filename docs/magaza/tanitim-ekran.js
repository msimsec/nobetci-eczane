// Tanıtım sayfasının (site-ankaraeczane/index.html) ekran görüntülerini ve simgesini üretir: uygulamanın kendi ekranları,
// örnek veriyle (test/ornek/yapay.html; eczaneler gerçek değildir). Açık tema + kırmızı renk, telefon genişliği.
// Çalıştırma: node docs/magaza/tanitim-ekran.js   (Playwright gerekir; çıktı site-ankaraeczane/ekran-*.jpg ve simge.png)
// Uygulamanın görünümü ya da simgesi değişince yeniden çalıştırılır.
const { chromium } = require('playwright');
const fs = require('fs'), http = require('http'), path = require('path');
const KOK = path.resolve(__dirname, '../../www'), OUT = process.argv[2] || path.resolve(__dirname, '../../site-ankaraeczane');
const YAPAY = fs.readFileSync(path.resolve(__dirname, '../../test/ornek/yapay.html'), 'utf8')
  .replace(/&lt;img src=x onerror=window.__xss=1&gt;/, 'TUZLUÇAYIR').replace(/&lt;b&gt;Kalın&lt;\/b&gt;/, 'Kalın').replace('<span>abc</span>', '<span>0 (312) 555 08 08</span>');
const srv = http.createServer((q, r) => {
  const y = path.join(KOK, q.url === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0]));
  if (!y.startsWith(KOK) || !fs.existsSync(y)) { r.writeHead(404); return r.end(); }
  fs.createReadStream(y).pipe(r);
});
(async () => {
  await new Promise(c => srv.listen(0, '127.0.0.1', c));
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, locale: 'tr-TR', timezoneId: 'Europe/Istanbul',
    geolocation: { latitude: 39.9208, longitude: 32.8541 }, permissions: ['geolocation'] });
  await ctx.addInitScript(() => {
    try { sessionStorage.setItem('nobetciEczane_acilis', '1'); } catch (e) {}                  // açılış animasyonu oynamasın
    window.Capacitor = { isNativePlatform: () => true, Plugins: {
      CapacitorHttp: { get: async o => { const r = await fetch(o.url); return { status: r.status, data: await r.text() }; } },
      Paylas: { metin: async () => {}, harita: async () => {} },
      Ses: { durum: async () => ({ var: true }), oku: async () => ({ ok: true }), sus: async () => {}, addListener: () => {} } } };
  });
  await ctx.route('https://www.aeo.org.tr/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=UTF-8',
    headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ status: 'success', html: YAPAY }) }));
  const p = await ctx.newPage(); const hata = []; p.on('pageerror', e => hata.push(e.message));
  await p.clock.setFixedTime(new Date('2026-11-25T21:00:00+03:00'));                           // akşam: nöbet başlamış, gündüz notu yok
  await p.goto('http://127.0.0.1:' + srv.address().port + '/'); await p.waitForSelector('#list .ph');
  const cek = async ad => { await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, 'ekran-' + ad + '.jpg'), type: 'jpeg', quality: 86 }); };
  await cek('liste');
  await p.fill('#searchInput', 'cinnah caddesi'); await p.press('#searchInput', 'Enter'); await p.waitForSelector('#resultBox:not([hidden])');
  await p.evaluate(() => window.scrollTo(0, 0)); await cek('arama');
  await p.click('#resultClose'); await p.click('#locBtn'); await p.waitForFunction(() => searchRes && searchRes.mode === 'near');
  await p.evaluate(() => document.getElementById('resultBox').scrollIntoView({ block: 'start' })); await p.evaluate(() => window.scrollBy(0, -14)); await cek('yakin');
  await p.click('#resultClose'); await p.click('#appTabs button[data-tab="ayarlar"]'); await cek('ayarlar');
  // Simge: tasarim/simge.svg → 512 px
  const s = await b.newPage({ viewport: { width: 512, height: 512 } });
  await s.setContent('<body style="margin:0">' + fs.readFileSync(path.resolve(__dirname, '../../tasarim/simge.svg'), 'utf8') + '</body>');
  await s.screenshot({ path: path.join(OUT, 'simge.png') });
  await b.close(); srv.close();
  console.log(hata.length ? hata : 'Tanıtım görüntüleri üretildi: ' + path.relative(process.cwd(), OUT));
})().catch(e => { console.error(e); process.exit(1); });
