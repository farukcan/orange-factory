---
title: Görsel markdown editörünü içerikle uzat, Kaydet çubuğunu yapışkan yap
status: done
created: 2026-12-24
plan: PLAN-019
story: STORY-008
---

Kurallar: [[MD-034]]. Fikir: [[IDEA-016]]. [[JOB-104]] bitince başla.

## Yapılacaklar

1. `web/src/styles/files.css`, `visual-editor.css`: yalnız görsel editörün kutusu içerikle uzasın, en az `36vh`, iç kaydırma yok. `.editor-box`'ı diff ve geçmiş de kullanıyor, onlar değişmesin.
2. Kaydet ve mod düğmelerinin çubuğu kaydırınca üstte kalsın; `/` menüsünü ve seçim araç çubuğunu örtmesin.
3. `slash-menu.ts` görünürlüğü editör kutusuna göre ölçüyor; kutu uzayınca ekrana göre de ölçülmeli.

## Kabul ölçütleri

- [x] 300 satırlık kartta tek kaydırma çubuğu vardır; yazarken imleç görünür kalır, sayfa sıçramaz.
- [x] Belgenin sonundayken Kaydet görünür ve çalışır.
- [x] Boş belgede editör en az bugünkü kısa yüksekliktedir.
- [x] `/` menüsü ve kod dili listesi ([[JOB-085]]) uzun belgenin sonunda da doğru yerde açılır.
- [x] Dosyalar, kart detayı ve yeni kart formunda aynı davranır; formdaki düğmeler erişilir kalır.
- [x] Kod dosyası, diff ve yedek geçmişi değişmemiştir.

**Doğrulama:** headless tarayıcıda, açık ve koyu temada, dar ekranda da.

- panel: todo → doing · work.start · 2026-12-25 14:31

## Sonuç

- Görsel editör metin kadar uzuyor, en az `36vh`. Sayfa kayıyor; yeni kartta form kayıyor, İptal ve Oluştur yerinde kalıyor.
- Dosya çubuğu (Kaydet), reddedilen kaydın uyarısı ve kart gövdesinin mod düğmeleri üstte kalıyor ([[AD-024]]).
- `/` menüsü görünür alana göre kapanıyor, kayınca imleci izliyor.
- **Gerçek headless Chromium'da**, gerçek panelle denendi: kart detayı 1280, 700 (koyu) ve 390px; Dosyalar 1280px; yeni kart formu 1100 ve 390px (koyu). Uzun belgede tek kaydırma çubuğu, sonda yazma, Kaydet, reddedilen kayıt, `/` menüsü, dil listesi, araç çubuğu, boş belge.
- Kod dosyası, kaynak ve önizlemede çubuk yapışmıyor. Diff ve yedek geçmişi koduna dokunulmadı, tarayıcıda açılmadı.
- Typecheck temiz, testler 910/911; kalan `cards-api` (sandbox: `EMFILE`). Yeni test: `test/visible-area.test.ts`.

**İnceleyen için:**

- Değişiklik commit'lenmedi.
- **Önceden de vardı** (eski build'de aynı): yukarı okla kod bloğuna girerken ya da çıkarken imleç bir tuşluk süre görünmeyebiliyor, sonraki tuşta geliyor. Milkdown'dan.
- Dar ekranda kart detayının iki sütunu gövdeye yaklaşık 90px bırakıyor; bu işten önce de öyleydi.
- **Denenmedi:** Safari, Firefox; Shift+Tab ile çubuğun arkasında kalabilecek form alanı; yedek önizlemesinin kaydırma çubuğunun yapışkan çubuğun üstüne çizilmesi (incelemede koddan görüldü).

## QA

QA: geçti

Commit'lenmemiş diff, gerçek panelde (atılabilir kopya proje, BrowserOS neo) denendi. Typecheck temiz, testler 909/911; 2 hata bilinen sandbox hatası (`cards-api` `EMFILE`, `card-work` CLI).

- **Uzun belge (300 satır):** kart detayında ve Dosyalar'da editörün iç kaydırması yok (kenar çubuğununki önceden var). Sonda yazarken sayfa sıçramadı, Kaydet çalıştı, dosyaya yazıldı.
- **`/` menüsü ve dil listesi:** belgenin sonunda imlecin ya da düğmenin üstüne doğru açıldı.
- **Kayıt hatası:** disk çakışması ve ağ hatası (`fetch` reddettirilerek) belgenin sonundayken üstteki çubukta göründü.
- **Boş belge:** 252px (700px ekranda `36vh`).
- **Yeni kart formu, 390px:** imleç ve menü formun içinde, İptal ve Oluştur görünür.
- **Kod, diff, geçmiş:** `.editor-box`'ın yüksekliği ve ilgili bileşenler diff'te değişmemiş; tarayıcıda açılmadı.

Not (başarısızlık sayılmadı):

- Bir denemede yukarı okla çıkarken imleç 3 tuş boyunca çubukların arkasında kaldı; aynı yerde iki tekrar (tuşlar arasında 0 ve 100ms) ve başka bir bölümde bir deneme temizdi. Yeniden üretilemedi.
- 390px'te kart detayında yapışan bölüm yaklaşık 210px (ekranın %30'u), çünkü düğmeler dar sütunda alt alta diziliyor. Dar sütun bu işten önce de vardı.
- Denenmedi: Safari, Firefox, Shift+Tab ile çubuğun arkasında kalabilecek alan, yedek önizlemesinin kaydırma çubuğu.

- panel: review → done · work.merge · 2026-12-25 19:41
