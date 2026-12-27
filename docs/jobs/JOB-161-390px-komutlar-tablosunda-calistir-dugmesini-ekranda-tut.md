---
title: 390px Komutlar tablosunda Çalıştır düğmesini ekranda tut
status: done
created: 2026-12-27
---

[[JOB-152]] QA'sında bulundu.

**Adımlar:** koyu tema, 390×844, Komutlar sayfası; Tab ile ilk "Çalıştır" düğmesine git.

**Olan:** düğme tablonun yatay kaydırmasında neredeyse tamamen ekran dışında; odak halkasının yalnız sol kenarı görünüyor.

**Olmalı:** dar ekranda düğme (ve halkası) tamamen görünür.

**Doğrulama:** 390px'te iki temada Tab ile görüntü.

- panel: todo → doing · kanban · 2026-12-27 17:10

## Sonuç

760px ve altında Komutlar tablosunun satırları alt alta dizilir; yatay kaydırma yok, düğme ve odak halkası tamamen ekranda ([[AD-036]]). Geniş ekran değişmedi. Değişiklik `of/JOB-161` dalında, commit edilmedi.

- **Kontroller:** typecheck temiz; 1259/1260 (tek hata sandbox'taki `EMFILE`, `cards-api.test.ts`); web build geçti. Post-change review: temiz.
- **Görüntü:** 390×844, açık ve koyu temada, derlenmiş CSS'li statik sayfada (`autofocus` ile odak). Gerçek panel sandbox'ta açılamadığı için Tab ile panel üzerinde denenmedi.
- **Denenmedi:** ekran okuyucu; `display: block` eski Safari'de tablo semantiğini düşürebilir.

## QA

QA: geçti

Gerçek panelde (derlenmiş dal, geçici justfile, headless Chromium) denendi:

- 390×844, açık ve koyu tema, Tab ile: her "Çalıştır" düğmesi ve halkası yatayda ekranda (25–81px).
- 320, 390, 759, 760px: tablo ve sayfa yatay kaymıyor. Uzun boşluksuz ad, uzun açıklama ve grup, bayrak uyarısı, çalışan (Durdur) ve biten (400 karakterlik çıktı, Temizle) satırlar dahil.
- 900, 1024, 1280px: yatay kayma yok. Chromium erişilebilirlik ağacında tablo, satır ve sütun başlıkları duruyor.
- typecheck temiz, web build geçti, testler 1259/1260 (tek hata sandbox'taki `EMFILE`). CSS yerleşimi vitest'te ölçülemediği için otomatik test eklenmedi.
- Kapsam dışı kalanlar: [[JOB-174]].
- Denenmedi: Safari, Firefox, ekran okuyucu, TR arayüz.

- panel: review → done · work.merge · 2026-12-27 17:51
