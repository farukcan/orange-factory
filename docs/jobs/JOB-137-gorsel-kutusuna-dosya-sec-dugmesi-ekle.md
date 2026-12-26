---
title: Görsel kutusuna Dosya seç düğmesi ekle
status: done
created: 2026-12-26
story: STORY-016
---

Kurallar: [[MD-036]]. [[JOB-136]] bitince başla.

## Yapılacaklar

1. `web/src/files/visual/address-input.ts`: adres kutusuna "Dosya seç" düğmesi ve gizli `<input type="file">` (PNG, JPEG, WebP, GIF).
2. Seçilen dosya [[JOB-136]]'nın ekleme fonksiyonundan geçer: tür, 10 MB, alt metin, hata. İkinci bir yol ya da yeni kural ekleme.
3. TR / EN metinler, `docs/spec.md`.

## Kabul ölçütleri

- [x] `/` → Görsel → "Dosya seç" yalnız klavyeyle çalışır; görsel kutunun yerine gelir, odak editöre döner.
- [x] Dosya seçmekten vazgeçince kutu ve yazılmış adres kalır.
- [x] Adres yazıp Enter'a basmak bugünkü gibi çalışır.
- [x] Yanlış tür ve büyük dosya, yapıştırmadaki hatayı verir.
- [x] Yeni kart formunda düğme formu göndermez.

**Doğrulama:** headless tarayıcıda, dar ekranda da.

- panel: todo → doing · work.start · 2026-12-27 01:31
- panel: started by an agent (session 9b1b0773-cc23-4157-bef5-27565902c4c6) · 2026-12-27 01:31

## Sonuç

- "Dosya seç" `web/src/files/visual/file-button.ts`; yapıştırmayla aynı `addImages` (images.ts). Karar: [[AD-032]].
- Dar ekranda adres kutusu 0 px'e sıkışıyordu; kutu artık satır kaydırıyor.
- Doğrulama: typecheck temiz; 1200 testten 1'i başarısız (`cards-api` dosya izleme, sandbox `EMFILE`). Tarayıcıda
  (BrowserOS neo, arka planda): yalnız klavye, vazgeçme, yanlış tür, 10 MB üstü, odak, 375 px, yeni kart formu,
  satır içi kutu, TR / açık tema.
- Denenmeyen: gerçek işletim sistemi dosya penceresi (dosya `filechooser` ile verildi), Safari / Firefox.
- Commit yok; değişiklikler `of/JOB-137` worktree'sinde.

## QA · 2026-12-27

QA: kaldı

Kabul ölçütlerinin beşi de geçiyor. Kalma nedeni, bu diff'in satır içi kutuda getirdiği bir dar ekran gerilemesi.

**Sorun (düşük önem): satır içi görsel kutusu "Dosya seç" ile taşıyor**
- Adımlar: `once ![]() sonra` satırı ve hücresinde `![]()` olan bir tablo içeren `.md` → Editör → pencere 375 px.
- Olan: kutu 262 px → 360 px (`height` 32). Sayfada yatay scroll çıkıyor (`scrollWidth` 403; düğme gizlenince 360).
  Düğme editörün (sağ 343) ve ekranın dışında kalıyor (305–393). 1200 px'te tablo hücresindeki kutu yan hücreye
  taşıyor (kutu sağı 1008, hücre sağı 889; düğmesiz 910, yani 21 px'lik taşma önceden de vardı).
- Olması gereken: satır içi kutu da editöre sığar (ör. blok kutu gibi satır kaydırır); yatay scroll çıkmaz.
- Yer: `web/src/styles/visual-editor.css`; `flex-wrap` yalnız `.milkdown-image-block` için yazılmış.
- Not: satır içi boş kutu yalnız kaynakta `![]()` varsa oluşur; `/` menüsü blok kutu açar.

**Geçenler** (headless tarayıcı, BrowserOS neo)
- Yalnız klavye: Tab → adres → Tab → "Dosya seç" → Enter; görsel kutunun yerine geçti, odak editöre döndü,
  kaydedince `assets/`'e yazıldı, alt metin dosya adı.
- Vazgeçme: kutu ve yazılmış adres kaldı. Yanlış tür (içeriği SVG olan `.png`), boş dosya, 10 MB + 1 bayt: hata,
  kutu kaldı. Tam 10 MB eklendi.
- Okuma sürerken: adres yazıp Enter (adres kazanır), undo, tümünü silme, iki kutudan birini kaldırma. Görsel başka
  yere yazılmadı.
- Yeni kart formu (375 px, TR, açık tema): dialog açık kaldı, kart oluşmadı. Blok kutu 375 ve 320 px'te taşmıyor.

**Testler:** `test/address-input.test.ts`'e iki test eklendi (vazgeçme; okuma bitmeden kutu yok). typecheck temiz;
1202 testten 1'i başarısız (`cards-api` dosya izleme, sandbox `EMFILE`).

**Denenmeyen:** gerçek işletim sistemi dosya penceresi, Safari / Firefox, ekran okuyucu, offline (dosya yerel okunuyor).

- panel: review → doing · work.send_back · 2026-12-27 01:50

## QA düzeltmesi · 2026-12-27

- Satır içi boş kutu artık blok kutu gibi satır kaydırıyor, adres alanı yere göre küçülüyor (`visual-editor.css`).
- Tarayıcıda (BrowserOS neo), satır ve tablo hücresi: 320 ve 375 px'te sayfada yatay scroll yok, kutular hücrede
  kalıyor; 1200 px'te tablo hücresindeki önceden var olan taşma da gitti. 375 px'te iki kutuya da dosya seçildi.
- typecheck ve testlerin sonucu yukarıdaki gibi (tek hata sandbox `EMFILE`). QA yeniden bakmalı.

## QA · 2026-12-27 (ikinci tur)

QA: geçti

- Önceki sorun giderildi. Headless tarayıcıda (BrowserOS neo), satır, tablo hücresi ve blok kutu; 320 / 375 / 768 /
  1200 px: sayfada yatay scroll yok. 1200 px'te tablo kutusu hücresinde.
- 375 px, TR: tablo hücresindeki kutuda Tab → "Dosya seç" → Enter → dosya; görsel hücreye girdi, odak editörde.
- typecheck temiz; 1202 testten 1201'i geçti, kalan `cards-api` dosya izleme (sandbox `EMFILE`).

**Küçük not (kalma nedeni değil):** 320 px + EN + kaynakta tablo hücresinde `![]()`: "Choose file" düğmesi (104 px)
88 px'lik kutudan ve hücreden 15 px taşıyor, yan hücrenin çizgisine biniyor. Düğme görünür ve tıklanır; TR'de
("Dosya seç") hücrede kalıyor.

**Denenmeyen:** gerçek işletim sistemi dosya penceresi, Safari / Firefox, ekran okuyucu.

- panel: review → done · work.merge · 2026-12-27 01:56
