# Uygulamanın sitesi ve destek adresi

Mağaza bir gizlilik politikası adresi ve bir iletişim e-postası ister. Görev & Not'taki düzenin aynısı kullanılır:
alan adı `simsec.app`, barındırma Firebase Hosting, DNS ve e-posta yönlendirmesi Cloudflare.

| | Görev & Not | Ankara Nöbetçi Eczane |
|---|---|---|
| Site klasörü | `site-tasknote/` | `site-ankaraeczane/` |
| Firebase Hosting sitesi | `simsec-tasknote` | `simsec-ankaraeczane` |
| Adres | `tasknote.simsec.app` | `ankaraeczane.simsec.app` |
| Gizlilik politikası | `https://tasknote.simsec.app/gizlilik.html` | `https://ankaraeczane.simsec.app/gizlilik.html` |
| Destek e-postası | `tasknote@simsec.app` | `ankaraeczane@simsec.app` |

Firebase projesi aynı: `gunluk-haftalik-rapor` (`.firebaserc`).

## Bir kez yapılacaklar

1. **Cloudflare → E-posta → E-posta Yönlendirme:** `ankaraeczane@simsec.app` için bir kural ekle, hedef olarak kendi posta kutunu seç
   (`tasknote@simsec.app` kuralıyla aynı). Bu yapılana kadar uygulamadaki "Geri bildirim" ve "Yanlış bilgi bildir" e-postaları geri döner.
2. **Firebase'de siteyi oluştur** (bu depo klasöründe):

   ```
   firebase hosting:sites:create simsec-ankaraeczane
   ```

3. **Yayımla:**

   ```
   firebase deploy --only hosting
   ```

   Site önce `https://simsec-ankaraeczane.web.app` adresinde açılır.
4. **Firebase Console → Hosting → simsec-ankaraeczane → Özel alan adı ekle:** `ankaraeczane.simsec.app`. Firebase'in verdiği DNS kaydını
   **Cloudflare → DNS**'e ekle (`tasknote` için eklenen kaydın benzeri; Firebase sertifikayı kendisi alacağı için kayıt "yalnız DNS" olmalı,
   turuncu bulut kapalı).
5. `https://ankaraeczane.simsec.app/gizlilik.html` açılıyorsa bu adres Play Console'da gizlilik politikası olarak yazılır.

## Sonraki değişikliklerde

`site-ankaraeczane/` içindeki bir dosya değişince: `firebase deploy --only hosting`. Uygulamadaki Ayarlar → Gizlilik bölümü ile
`site-ankaraeczane/gizlilik.html` aynı şeyi anlatır; biri değişirse diğeri de güncellenir.

## simsec.app (kök site)

`site-simsec/` klasörü `simsec.app` adresindeki tanıtım sayfasıdır. İlk kurulum bir kez yapılır:

1. **Firebase Console → Hosting → Başka site ekle.** Site kimliği olarak `simsec-app` yazın. Bu ad alınmışsa başka bir ad seçin ve `firebase.json` içindeki `"site": "simsec-app"` satırını aynı adla değiştirin.
2. Bilgisayarda yayımlayın:

   ```bash
   firebase deploy --only hosting:simsec-app
   ```

   Sayfa önce `https://simsec-app.web.app` adresinde açılır; burada bakıp doğrulayın.
3. **Firebase Console → o site → Özel alan adı ekle → `simsec.app`.** Firebase kök alan adı için kayıtlar gösterir (genelde bir ya da iki `A` kaydı ve bir `TXT` doğrulama kaydı).
4. **Cloudflare → DNS**'e bu kayıtları ekleyin. Bulut simgesi **gri ("DNS only")** kalmalı; turuncu olursa Firebase sertifika alamaz. `simsec.app` için daha önce eklenmiş başka bir `A` / `CNAME` kaydı varsa çakışır, onu kaldırın.
5. Sertifika gelene kadar (dakikalar ile birkaç saat arası) tarayıcı sertifika uyarısı verebilir; `ankaraeczane` kurulumunda da böyle olmuştu.

Sonraki güncellemelerde yalnız 2. adım gerekir. `firebase deploy --only hosting` iki siteyi birlikte yayımlar.
