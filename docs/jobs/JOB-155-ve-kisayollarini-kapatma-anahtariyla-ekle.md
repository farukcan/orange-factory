---
title: / ve ? kısayollarını kapatma anahtarıyla ekle
status: done
created: 2026-12-27
plan: PLAN-020
story: STORY-017
---

Karar: [[MD-037]]. Toplantı: [[MTG-010]].

**Yapılacak**
- Tek `keydown` dinleyicisi, `App`te bir kez.
- Şunlarda hiçbir şey yapma: `defaultPrevented`, `isComposing`, `repeat`, meta / ctrl / alt; hedef `input`, `textarea`, `select`, `[contenteditable]` ya da Monaco içinde; açık `dialog` var.
- Shift'i eleme: Türkçe Q'da `/` Shift+7'dir. Tuşu `event.key` ile oku.
- `?` listesi `ModalFrame` ile; mevcut kısayollar ve kapatma anahtarı içinde. Listeyi fareyle açan düğme sidebar'ın altında.
- `docs/spec.md`'yi güncelle.

**Kabul:** [[STORY-017]] ölçütleri. Dinleyicinin eleme kuralı için birim testi.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-27 02:53

**Sonuç** (branch `of/JOB-155`)
- `web/src/shortcuts/`: eleme kuralı (`single-key.ts`, testi `test/single-key.test.ts`) ve liste + dinleyici (`Shortcuts.tsx`). Düğme sidebar'da olduğu için bileşen `App` yerine `Sidebar`'da bağlı; yine tek dinleyici.
- typecheck geçti; testler 1249/1251 (kalan 2'si sandbox: `fs.watch` EMFILE, worktree yazma izni).
- Headless kontrol: `/`, `?`, yazı alanı, açık dialog, Esc ve odak dönüşü, kapatma anahtarı yenilemeden sonra. Görüntü: 1440×900 ve 390×844, TR açık / EN koyu (dört birleşimin hepsi değil).
- Denenmedi: gerçek Türkçe Q klavye; Monaco ve görsel editörde canlı tuş (yalnız seçici ve birim testi).
- QA / insan için: listede [[MD-037]]'nin saydıkları var; büyütücü (`+ - 0 1`, oklar) ve görsel editör (Alt+F10, kart linkinde ⌘Enter) tuşları yok. [[STORY-017]] "bütün kısayollar" diyor.

## QA

QA: kaldı

**1. Dosyalar sayfasında "İçerikte" modunda `/` çalışmıyor** (ölçüt 1)
- Adımlar: `#/files` → "İçerikte" seç → odağı kutudan çıkar → `/`.
- Olan: odak `body`'de kalıyor. Tuş yine de `preventDefault` ediliyor.
- Olması gereken: görünen içerik arama kutusuna odaklanmalı.
- Neden: `Shortcuts.tsx` `main input[type="search"]` ile ilk kutuyu alıyor. `FileBrowser` iki kutuyu da mount ediyor; ilki (ada göre) `hidden`. İlk **görünen** kutu seçilmeli.

**2. Görsel editörün araç çubuğunda `?` listeyi açıyor** (ölçüt 3, [[MD-037]])
- Adımlar: `#/files` → `README.md` → "Editör" → bir kelimeye çift tıkla → Alt+F10 (odak "Bold" düğmesinde) → `?`.
- Olan: kısayol listesi açılıyor.
- Olması gereken: görsel editörde `/` ve `?` çalışmamalı.
- Neden: `single-key.ts` içindeki `TYPING` yalnız `[contenteditable]`'ı tutuyor; araç çubuğu onun dışında. `.visual-editor` eklenmeli ve `test/single-key.test.ts`'e durumu eklenmeli.

**Geçenler** (canlı panel, headless)
- `/`: Oturumlar, Dosyalar (ada göre), kart tablosu odaklanıyor; Genel bakış, Kararlar, Git, Agent'lar, kanban'da bir şey olmuyor. Shift basılı `/` çalışıyor (sentetik olay).
- `?`: liste açılıyor, Esc kapatıyor, odak eski yerine dönüyor (menü linki ve düğme). İkinci `?` ikinci dialog açmıyor.
- Monaco'da `/?` yazı olarak giriyor; satır numarası alanında ve açık dialog'da liste açılmıyor. Görsel editörde metin yazarken liste açılmıyor.
- Anahtar: kapatınca yenilemeden sonra da kapalı, düğme listeyi yine açıyor, açınca `?` geri geliyor.
- Görüntü: TR ve EN, açık ve koyu, 1440×900 ve 390×844 (her boyutta iki dil/tema eşleşmesi); liste taşmıyor.
- typecheck geçti; testler 1250/1251. Kalan 1: `cards-api.test.ts` "file events", sandbox'taki `EMFILE` (`fs.watch`). Vite config yüklemesi sandbox'ta symlink'li `node_modules`'a yazamadığı için web build `--configLoader runner` ile alındı.

**Not (kaldı nedeni değil):** [[STORY-017]] "bütün kısayollar" diyor; listede [[MD-037]]'nin saydıkları var. Görsel editörün Alt+F10 ve kart linkinde ⌘/Ctrl+Enter tuşları ile büyütücünün `+ - 0 1` ve ok tuşları yok. Ölçüt harfiyen istenecekse eklenmeli ya da ölçüt daraltılmalı.

**Denenmedi:** gerçek Türkçe Q klavye; Git sayfasındaki diff editörü.

- panel: review → done · work.merge · 2026-12-27 15:12
