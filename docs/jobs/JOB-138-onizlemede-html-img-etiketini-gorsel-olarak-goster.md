---
title: Önizlemede HTML img etiketini görsel olarak göster
status: review
created: 2026-12-26
---

GitHub, yapıştırılan resmi `<img …>` olarak yazar; önizleme ham HTML'i metin gösterdiği için README'deki resim görünmüyordu.

## Yapılanlar

- `web/src/files/preview/htmlImages.ts`: ham HTML içindeki `<img>` markdown görseli olur, `![](…)` ile aynı yoldan
  (`MediaView`, URL kuralları, görüntüleyici) geçer. Yalnız `src` ve `alt` okunur; `width` / `height` yok sayılır.
- Başka HTML, yorum içindeki ve `src`'siz `<img>` metin kalır.
- Görsel editör ve oturum timeline'ı kapsam dışı.

## Doğrulama

- `test/html-images.test.ts`; typecheck ve tüm testler geçer.
- Headless Chromium'da kart önizlemesi: README'deki GitHub resmi yüklenir (1752×2336), `<script>` metin kalır ve çalışmaz.
