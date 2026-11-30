// "npx cap add android" ile üretilen Android projesine uygulamanın kendi parçalarını ekler:
//   1) SesPlugin.java, PaylasPlugin.java, WidgetPlugin.java, EnYakinWidget.java, SeritWidget.java ve MainActivity.java (android-ek/ klasöründen);
//      widget alıcıları manifest'e, düzenleri ve yazıları android-ek/res/ ile res/ altına
//   2) AndroidManifest.xml'e ses tanıma / sesli okuma için <queries> bloğu (Android 11+ paket görünürlüğü)
//   3) Google'a otomatik uygulama yedeği kapatılır (allowBackup=false)
//   4) Konum izni ("Konumuma en yakın" düğmesi; izin düğmeye basılınca sorulur)
//   5) Sürüm adı package.json'dan build.gradle'a yazılır
//   7) Uygulama adı (capacitor.config.json) ve simgenin altındaki kısa ad (package.json → simgeAdi) strings.xml'e yazılır
//   6) Simge ve açılış ekranı (android-ek/res/; "npm run simge:uret" ile üretilir) res/ altına kopyalanır,
//      açılış ekranının zemin rengi koyu yapılır
// Yinelenebilir: kaç kez çalıştırılırsa çalıştırılsın sonuç aynıdır. "npm run android:hazirla" bunu çağırır.
const fs = require('fs');
const path = require('path');

const kok = path.join(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(kok, 'capacitor.config.json'), 'utf8'));
const paket = cfg.appId;
const android = path.join(kok, 'android');
const ana = path.join(android, 'app', 'src', 'main');

if (!fs.existsSync(ana)) {
  console.error('android/ klasörü yok. Önce bir kez şunu çalıştırın:  npx cap add android');
  process.exit(1);
}

// 1) Java dosyaları
const javaHedef = path.join(ana, 'java', ...paket.split('.'));
fs.mkdirSync(javaHedef, { recursive: true });
for (const ad of ['SesPlugin.java', 'PaylasPlugin.java', 'KonumPlugin.java', 'WidgetPlugin.java', 'EnYakinWidget.java', 'EnYakin2Widget.java', 'SesWidget.java', 'SeritWidget.java', 'MainActivity.java']) {
  let kod = fs.readFileSync(path.join(kok, 'android-ek', ad), 'utf8');
  kod = kod.replace(/^package\s+[\w.]+;/m, 'package ' + paket + ';');
  fs.writeFileSync(path.join(javaHedef, ad), kod);
}

// 2) ve 3) AndroidManifest.xml
const mfYol = path.join(ana, 'AndroidManifest.xml');
let mf = fs.readFileSync(mfYol, 'utf8');
const isaret = '<!-- nobetci-eczane: ses -->';
if (!mf.includes(isaret)) {
  const blok = [
    '',
    '    ' + isaret,
    '    <queries>',
    '        <intent>',
    '            <action android:name="android.speech.action.RECOGNIZE_SPEECH" />',
    '        </intent>',
    '        <intent>',
    '            <action android:name="android.intent.action.TTS_SERVICE" />',
    '        </intent>',
    '    </queries>',
    ''
  ].join('\n');
  const yeni = mf.replace(/(<manifest\b[^>]*>)/, '$1\n' + blok);
  if (yeni === mf) {
    console.error('AndroidManifest.xml içinde <manifest> etiketi bulunamadı; <queries> bloğu eklenemedi.');
    process.exit(1);
  }
  mf = yeni;
}
mf = mf.replace(/android:allowBackup="true"/, 'android:allowBackup="false"');
if (!/android:allowBackup="false"/.test(mf)) console.warn('UYARI: AndroidManifest.xml içinde allowBackup="false" yapılamadı; Gizlilik sayfası "Google yedeklemesi kapalı" diyor, elle denetleyin.');

// Harita uygulaması var mı diye bakabilmek için (PaylasPlugin.harita) geo: bağlantısı görünür kılınır.
const haritaIsaret = '<!-- nobetci-eczane: harita -->';
if (!mf.includes(haritaIsaret)) {
  const blok = ['', '    ' + haritaIsaret, '    <queries>', '        <intent>', '            <action android:name="android.intent.action.VIEW" />',
    '            <data android:scheme="geo" />', '        </intent>', '    </queries>', ''].join('\n');
  mf = mf.replace(/(<manifest\b[^>]*>)/, '$1\n' + blok);
}

// Ana ekran widget'ları: alıcılar <application> içine yazılır (düzenleri ve yazıları android-ek/res/ ile kopyalanır).
const widgetIsaret = '<!-- nobetci-eczane: widget -->';
const WIDGETLAR = [['EnYakinWidget', 'widget_enyakin_ad', 'widget_enyakin_info'], ['EnYakin2Widget', 'widget_enyakin2_ad', 'widget_enyakin2_info'],
  ['SesWidget', 'widget_ses_ad', 'widget_ses_info'], ['SeritWidget', 'widget_serit_ad', 'widget_serit_info']];
{
  // Alıcılar tek tek denetlenir: önceki sürümle kurulmuş projede bir kısmı zaten vardır, yalnız eksikler eklenir.
  const eksik = WIDGETLAR.filter(w => !mf.includes('android:name=".' + w[0] + '"'));
  if (eksik.length) {
    const alici = ([sinif, ad, bilgi]) => [
      '        <receiver android:name=".' + sinif + '" android:exported="true" android:label="@string/' + ad + '">',
      '            <intent-filter>', '                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />', '            </intent-filter>',
      '            <meta-data android:name="android.appwidget.provider" android:resource="@xml/' + bilgi + '" />',
      '        </receiver>'].join('\n');
    const blok = (mf.includes(widgetIsaret) ? [] : ['        ' + widgetIsaret]).concat(eksik.map(alici), ['']).join('\n');
    const yeni = mf.replace(/([ \t]*<\/application>)/, blok + '$1');
    if (yeni === mf) console.warn('UYARI: AndroidManifest.xml içinde </application> bulunamadı; widget alıcıları eklenemedi.');
    mf = yeni;
  }
}

// 4) Konum izni
const konumIsaret = '<!-- nobetci-eczane: konum -->';
if (!mf.includes(konumIsaret)) {
  const blok = [
    '',
    '    ' + konumIsaret,
    '    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />',
    '    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />',
    '    <uses-feature android:name="android.hardware.location.gps" android:required="false" />',
    ''
  ].join('\n');
  mf = mf.replace(/(<manifest\b[^>]*>)/, '$1\n' + blok);
}
fs.writeFileSync(mfYol, mf);

// 5) Sürüm adı
const surum = JSON.parse(fs.readFileSync(path.join(kok, 'package.json'), 'utf8')).version;
const gradleYol = path.join(android, 'app', 'build.gradle');
let surumNot = 'build.gradle bulunamadı, sürüm adı yazılmadı';
if (fs.existsSync(gradleYol)) {
  const g = fs.readFileSync(gradleYol, 'utf8');
  const g2 = g.replace(/versionName\s+"[^"]*"/, 'versionName "' + surum + '"');
  if (g2 !== g) fs.writeFileSync(gradleYol, g2);
  surumNot = /versionName\s+"/.test(g) ? 'sürüm adı ' + surum : 'build.gradle içinde versionName bulunamadı';
}

// 6) Simge ve açılış ekranı
const resKaynak = path.join(kok, 'android-ek', 'res'), resHedef = path.join(ana, 'res');
let simgeNot = 'android-ek/res yok, simge kopyalanmadı';
if (fs.existsSync(resKaynak)) {
  let n = 0;
  (function kopyala(k, h) {
    fs.mkdirSync(h, { recursive: true });
    for (const e of fs.readdirSync(k, { withFileTypes: true })) {
      if (e.isDirectory()) kopyala(path.join(k, e.name), path.join(h, e.name));
      else { fs.copyFileSync(path.join(k, e.name), path.join(h, e.name)); n++; }
    }
  })(resKaynak, resHedef);
  simgeNot = 'simge ve açılış ekranı (' + n + ' dosya)';
  // Android 12+ açılışta simgeyi düz bir zemin üstünde gösterir; zemin uygulamanın koyu rengi olsun.
  const stilYol = path.join(resHedef, 'values', 'styles.xml');
  if (fs.existsSync(stilYol)) {
    const st = fs.readFileSync(stilYol, 'utf8');
    const ZEMIN = '#170E0F';      // simge-uret.js'teki açılış zemini ve index.html'deki #acilis ile aynı
    const satir = '<item name="windowSplashScreenBackground">' + ZEMIN + '</item>';
    const st2 = st.includes('windowSplashScreenBackground')
      ? st.replace(/<item name="windowSplashScreenBackground">[^<]*<\/item>/, satir)      // önceki rengi (ör. eski yeşil simgenin zemini) günceller
      : st.replace(/(<style name="AppTheme\.NoActionBarLaunch" parent="Theme\.SplashScreen">)/, '$1\n        ' + satir);
    if (st2 !== st) fs.writeFileSync(stilYol, st2);
    else if (!st.includes(satir)) simgeNot += ', açılış zemin rengi yazılamadı (stil bulunamadı)';
  }
}

// 7) Uygulama adı: app_name (telefon ayarlarında görünen tam ad) capacitor.config.json'dan,
//    title_activity_main (ana ekranda simgenin altında yazan ad) package.json'daki "simgeAdi" alanından; yoksa tam ad.
const adYol = path.join(ana, 'res', 'values', 'strings.xml');
let adNot = 'strings.xml bulunamadı, uygulama adı yazılmadı';
if (fs.existsSync(adYol) && cfg.appName) {
  const simgeAdi = JSON.parse(fs.readFileSync(path.join(kok, 'package.json'), 'utf8')).simgeAdi || cfg.appName;
  const xml = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/'/g, "\\'");
  const sx = fs.readFileSync(adYol, 'utf8');
  const sx2 = sx.replace(/(<string name="app_name">)[^<]*(<\/string>)/, '$1' + xml(cfg.appName) + '$2')
    .replace(/(<string name="title_activity_main">)[^<]*(<\/string>)/, '$1' + xml(simgeAdi) + '$2');
  if (sx2 !== sx) fs.writeFileSync(adYol, sx2);
  adNot = 'uygulama adı "' + cfg.appName + '", simge altı "' + simgeAdi + '"';
}

console.log('Android ekleri yerleştirildi: ' + path.relative(kok, javaHedef) + ' (SesPlugin, PaylasPlugin, KonumPlugin, WidgetPlugin, dört widget, MainActivity), AndroidManifest.xml (<queries>, konum izni, widget alıcıları, allowBackup=false), ' + surumNot + ', ' + simgeNot + ', ' + adNot + '.');
