---
title: Editör modunu Dosyalar, kart gövdesi ve yeni kart formuna bağla
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-077]]'den sonra; yayından önce [[JOB-078]], [[JOB-080]] ve [[JOB-081]] de bitmeli.

## Yapılacaklar

1. `ModeToggle` üç mod: Editör / Önizleme / Kaynak. Varsayılan Önizleme (yeni kartta bugünkü gibi Kaynak), son seçim hatırlanır. Agent ve skill dosyalarında Editör yok.
2. `FileBody` (Dosyalar'daki `.md`) ve `BodyEditor` (kart detayı, yeni kart formu) Editör modunu gösterir. Frontmatter ile baş ve sondaki boş satırlar editöre verilmez.
3. İlk değişiklikte "kaydedilmemiş"; markdown Kaydet, ⌘S ve mod değişiminde alınır, son yazılan harfler kaybolmaz (Crepe'in dinleyicisi 200 ms bekliyor).
4. Temizken dosya diskte değişirse editör yenilenir; kaydedilmemiş düzenleme varsa çakışma uyarısı çıkar.
5. Editör yüklenemezse hata kutusu; metin Kaynak'ta durur (`PreviewBoundary` gibi).
6. `docs/spec.md`'yi güncelle.

**Doğrulama:** [[STORY-008]] ölçütleri tarayıcıda, açık ve koyu temada; üç mod arasında gidip gelince düzenleme kaybolmuyor.

## Sonuç

Altı madde de yapıldı. Mod kuralları `web/src/files/markdown-mode.ts`, editörde bekleyen düzenleme `web/src/files/useHeldEdits.ts`. Seçim [[AD-009]].

- Dosyalar'da açık dosya da artık diski izliyor; önceden yalnız kart detayı izliyordu.
- Çakışma uyarısı bugünkü gibi kaydederken çıkar, dosya diskte değiştiği anda değil.
- İncelemede bulunup düzeltildi: kapanış `---`'ından sonra satır sonu olmayan dosyada gövde yazınca frontmatter bozuluyordu (Kaynak'ta da vardı); düzenleme sürerken sınıfın şeması bozulursa yazılan kayboluyordu.

**Doğrulandı:** typecheck ve build temiz, testler 655/657; kalan ikisi sandbox'tan (`listen EPERM`, `EMFILE`). Chromium'da gerçek build ile 37 kontrol geçti: üç mod arası geçiş, ⌘S, geri alma, çakışma, frontmatter, yeni kart, agent dosyası, yüklenemeyen editör. Bu denemede API yanıtları taklitti. Koyu tema kart detayında görüldü.

**Denenmedi:** çalışan gerçek panel (sandbox port açtırmıyor), Safari ve Firefox. Merge'den önce sandbox dışında `npm test`.

**Yayından önce:** [[JOB-078]], [[JOB-080]], [[JOB-081]] ve [[JOB-083]].

## QA (2026-12-23)

Bu işin maddelerinde hata bulunmadı; merge'e uygun. Headless Chromium'da, gerçek build ve gerçek server koduyla (port açmadan) denendi. Yalnız `/api/events` taklitti.

- **Kayıp yok:** `docs/` altındaki 194 `.md` Editör'de açıldı, hiçbiri dokunmadan "kaydedilmemiş" olmadı; sonuna metin eklenip kaydedilince var olan hiçbir satır değişmedi.
- **Son harfler:** yazıp hemen ⌘S, mod ya da sekme değişimi, Oluştur ve kayıt sürerken yazma; hepsinde metin duruyor. Görsel açıklaması da.
- **Disk:** temizken yenileniyor; kirliyken kayıt çakışma uyarısı veriyor, dosyaya yazmıyor. Dosya silinirse hata çıkıyor, metin duruyor.
- **Diğer:** boş dosya, yalnız frontmatter, şeması bozulan sınıf, arama sonucuna atlama, agent dosyası, yüklenemeyen editör, çift ⌘S. Dışarıya istek yok (görsel ekleme denenmedi: [[JOB-083]]).
- **Testler:** typecheck ve build temiz, 655/657; kalan ikisi sandbox'tan (`EPERM`, `EMFILE`).

**[[JOB-078]] birleştikten sonra** (`9109373`, `VisualEditor.tsx`'te çakışma çözülmüştü): yeni hata yok, merge'e uygun. Testler 659/661, kalan yine aynı ikisi.
- Dosyalar akışı yeniden geçti: mod geçişi, ⌘S, geri alma, çakışma, frontmatter.
- Gerçek yeni kart formu ve kart detayında (1300×900 ve 1000×420) `/` menüsü ile araç çubuğu kırpılmıyor. ⌘S menü açıkken, araç çubuğundayken ve kod bloğundayken metni eksiksiz kaydediyor.
- Panel dili değişince temiz dosya temiz, düzenlenen dosya düzenlemesiyle kalıyor.
- Bilinen: imleç metindeyken Esc yeni kart dialog'unu kapatmaz (tuşu editör yutuyor); alanlardayken kapatma sorusu çıkar.
- 390px genişlikte kart detayının sütunları üst üste biniyor, Editör düğmesine basılamıyor. Bu iş sayfa düzenine dokunmadı; yeni kart formu 390px'te düzgün açılıyor.

**Denenmedi:** canlı `/api/events` bağlantısı, Safari, Firefox, ekran okuyucu. Editör akışının otomatik testi yok: projede DOM testi altyapısı yok.

- panel: todo → doing · work.start · 2026-12-23 19:40
- panel: review → doing · work.send_back · 2026-12-23 20:59
- panel: doing → review · work.review · 2026-12-23 21:00
- panel: review → done · work.merge · 2026-12-23 21:07
