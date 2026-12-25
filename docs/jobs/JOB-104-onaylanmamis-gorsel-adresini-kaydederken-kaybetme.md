---
title: Onaylanmamış görsel adresini kaydederken kaybetme
status: done
created: 2026-12-24
story: STORY-008
---

[[JOB-083]] incelemesinde bulundu, ondan önce de vardı. [[STORY-008]]: içerik kaybı olmaz.

**Tekrar:** görsel editörde `/` → Görsel, kutuya `https://ext.test/a` yaz, Enter'a ya da "Tamam"a basmadan kaydet.

- **Olan:** dosyaya `![]()` yazılır, yazılan adres uyarısız kaybolur.
- **Olması gereken:** kutudaki adres kaydedilir. `VisualEditor.take()` görselin alt yazısı için bunu zaten yapıyor (`.caption-input`); adres kutusu `web/src/files/visual/address-input.ts`'te.

**Doğrulama:** aynı adımlar; dosyada `![](https://ext.test/a)` var. Yalnız var olan boş `![]()` olan dosyada kutuya yazınca da "kaydedilmemiş" görünür.

- panel: todo → doing · work.start · 2026-12-24 21:27

## Sonuç

- `take()` metni yazmadan önce adres kutularının hepsini onaylar (blok ve satır içi). Kutuya yazınca "kaydedilmemiş" görünür, kutu geri boşaltılınca kalkar.
- Gerçek editör component'leriyle jsdom'da denendi: düzeltmeden önce kırmızı, sonra yeşil. Görsel `/` menüsünden değil, editör işlemiyle eklendi. Kalıcı test: `test/address-input.test.ts`.
- **İncelemede bakılacak:** gerçek tarayıcıda denenmedi (sandbox Chromium'u açtırmıyor). Kutudayken ⌘S'ten sonra odak editörden çıkıyor olabilir; ikinci ⌘S çalışıyor mu?
- **Kapsam dışı:** kutu doluyken arayüz dili değişirse kutu yeniden çizilir, yazılan adres silinir.

## QA: geçti

Gerçek `VisualFile` + `useFileEditor` + Milkdown, jsdom'da, sahte sunucuyla denendi (geçici test, repoda yok). Aynı test düzeltmesiz kodda kırmızı.

- Eklenen görsele `https://ext.test/a` yazıp ⌘S: dosyaya `![](https://ext.test/a)` yazılır, "kaydedilmemiş" kalkar.
- Var olan boş `![]()`: yazınca "kaydedilmemiş" görünür, silince kalkar.
- Kenarlar: aynı anda blok + iki satır içi kutu (boş kalan boş kalır), boşluklu ve parantezli adres, sunucuya ulaşılamayan kayıt (adres durur, ikinci deneme yazar), eklemeyi geri alma, mod değiştirme.
- Typecheck temiz. Testlerde tek kalıcı kırmızı `cards-api.test.ts`: `EMFILE`, dosya izleme; bu diff ona dokunmuyor.

**Denenmedi:** gerçek tarayıcı (sandbox headless Chromium'u açtırmıyor) ve görseli `/` menüsünden ekleme.

**Kalıcı testin sınırı:** `test/address-input.test.ts` yalnız iki yardımcıyı sınar; `take()` onları çağırmayı bırakırsa yakalamaz. Yakalaması için projeye jsdom gerekir.

**Kapsam dışı, iş açıldı:** kutudan sonra odağın düşmesi (karttaki soru: evet, ikinci ⌘S çalışmıyor) [[JOB-121]]; dil değişince adresin silinmesi [[JOB-122]].

- panel: review → done · work.merge · 2026-12-25 01:05
