---
title: Dil değişince görsel kutusuna yazılan adresi koru
status: done
created: 2026-12-25
story: STORY-008
---

[[JOB-104]] QA'inde bulundu, ondan önce de vardı. [[STORY-008]]: içerik kaybı olmaz.

**Tekrar:** görsel editörde, içinde boş `![]()` olan dosyada kutuya `a.png` yaz, onaylamadan sidebar'dan arayüz dilini değiştir, sonra kaydet.

- **Olan:** kutu yeniden çizilir ve boşalır. "Kaydedilmemiş" görünmeye devam eder, ama kaydedince dosyaya hiçbir şey yazılmaz; adres uyarısız kaybolur.
- **Olması gereken:** yazılan adres kutuda kalır ya da belgeye geçer.

Yeniden çizdiren: `setTexts` (`web/src/files/visual/VisualEditor.tsx`). jsdom'da gerçek component'lerle görüldü.

**Doğrulama:** aynı adımlar; dosyada `![](a.png)` var.

- panel: todo → doing · work.start · 2026-12-25 21:20

## Sonuç

- Dil değişince yazılan adresler yeniden çizilen kutulara geri konur (blok ve satır içi), "Tamam" düğmesi de görünür kalır. Boş kutu boş kalır.
- Adres belgeye geçirilmedi: dil değiştirmek onay değil, yarım adrese istek giderdi ([[JOB-083]]).
- Gerçek `VisualEditor` ile jsdom'da denendi (geçici test, repoda yok): aynı adımlar düzeltmeden önce kırmızı, sonra yeşil; kaydederken alınan metinde `![](a.png)` var.
- Kalıcı test: `test/address-input.test.ts`; yalnız yardımcıyı sınar, `setTexts` onu çağırmayı bırakırsa yakalamaz.
- Typecheck temiz. Tüm testlerde 2 kırmızı, ikisi de sandbox'ta önceden bilinen: `cards-api.test.ts` (`EMFILE`), `card-work.test.ts` (CLI).
- **Denenmedi:** gerçek tarayıcı ve tam panelde dosyaya kayıt.

## QA: geçti

Gerçek panelde, gerçek tarayıcıda (BrowserOS neo), atılabilir bir projede denendi; dosyalar diskten okundu.

- Kabul (boş `![]()`, `a.png` yaz, onaylamadan dili 3 kez değiştir, kaydet): adres ve "Tamam" kutuda kalır, dosyada `![](a.png)`. Onaydan önce `a.png` için istek gitmez.
- Kontrol: düzeltmesiz build'de aynı adımlarda kutu boşalır, dosya `![]()` kalır.
- Kenarlar: 5 kutu birden (blok, satır içi, liste, tablo; boş kalanlar boş kalır), boşluklu ve parantezli adres, 3000+ karakter, tırnak ve `<>`, yazıp silme ve boşken dil değiştirme (temiz kalır), yeniden çizilen kutuda Enter ve "Tamam".
- Typecheck temiz; 945 testten 943 yeşil. 2 kırmızı sandbox'ta önceden bilinen (`EMFILE` dosya izleme, CLI); bu diff onlara dokunmuyor.

**Denenmedi:** kart detayı ve yeni kart formu (aynı `VisualEditor`), klavyeyle dil değiştirme, kayıt sırasında sunucunun kapalı olması (diff kayıt yoluna dokunmuyor).

**Kalıcı testin sınırı:** `test/address-input.test.ts` yalnız yardımcıyı sınar; `setTexts` onu çağırmayı bırakırsa yakalamaz (projede jsdom yok).

- panel: review → done · work.merge · 2026-12-25 21:32
