---
title: Dar ekranda Oturumlar sayfasının yatay taşmasını gider
status: done
created: 2026-12-26
---

[[JOB-129]] yapılırken görüldü; o işin kapsamında değildi.

**Adımlar:** pencereyi 390×844 yap → Oturumlar; listede boşluksuz uzun adlı bir oturum olsun.

**Olan:** sayfa yatay kayıyor (140 harflik tek kelimelik adla 320px'te 1377px, 390px'te 1307px, 700px'te 997px). Tablo (`web/src/pages/SessionsPage.tsx`) `.table-scroll` içinde değil. Kısa adlarla ölçülmedi.

**Olması gereken:** sayfa kaymaz, tablo kendi kutusunda kayar.

Aynı sarmayı almayan iki tablo daha var, taşıp taşmadıkları ölçülmedi: `files/HistoryList.tsx`, `session/context/WindowSection.tsx`.

## Doğrulama

Headless tarayıcıda 320, 390, 700px'te Oturumlar: `scrollWidth - clientWidth` = 0.

- panel: todo → doing · work.start · 2026-12-26 23:09
- panel: started by an agent (session 54a8e028-07cb-40d0-9868-2c25a40ccd7c) · 2026-12-26 23:09

## Sonuç

`SessionsPage.tsx` tablosu `.table-scroll` içine alındı (`of/JOB-131` dalı).

Headless ölçüm, 140 harflik adla, sayfanın `scrollWidth - clientWidth` değeri:

| Genişlik | Sarmasız | Sarmalı |
|---|---|---|
| 320px | 1361 | 0 |
| 390px | 1291 | 0 |
| 700px | 981 | 0 |

`typecheck` ve build temiz. `vitest`: 1165/1166; kalan hata sandbox'taki `EMFILE` (`cards-api` file events).

`files/HistoryList.tsx` ve `session/context/WindowSection.tsx` tabloları ölçülmedi ve değiştirilmedi.

## QA (2026-12-26)

Commit `56cda8e` (commit'lenmemiş değişiklik yok). Diff yalnız `SessionsPage.tsx` tablosunu `.table-scroll` ile sarıyor; içerik aynı.

Ölçüm: gerçek panel, atılabilir proje ve sahte `HOME`, Chromium (BrowserOS neo, arka plan sekmesi; headless Chromium sandbox'ta açılmadı). 140 harflik tek kelimelik, kısa ve çok kelimeli uzun adlı üç oturum.

| Genişlik | Sayfa taşması | Aynı sayfada sarma etkisiz bırakılınca |
|---|---|---|
| 320px | 0 | 1361px |
| 390px | 0 | 1291px |
| 700px | 0 | 981px |
| 761px | 0 | 1168px |
| 1280px | 0 | 649px |

- **Kriter, sayfa kaymaz, tablo kendi kutusunda kayar:** geçti. Beş genişlikte de kutu kaydırılınca son sütundaki yeniden adlandır düğmesi görünüyor.
- Mesaj araması (satır içinde 200 harflik tek kelimelik sonuçlarla) sayfayı taşırmıyor. Boş liste ve 300 harflik arama metniyle de 0.
- Typecheck ve build temiz. `vitest`: 1164/1166; kalanlar `cards-api` (sandbox: `EMFILE`) ve `card-work` CLI testinin zaman aşımı (tek başına 9/9 geçiyor).
- Yeni otomatik test yok: yerleşim ölçümü tarayıcı ister, projede o düzen yok.
- Kapsam dışı: yedek listesi ve context tablosu dar ekranda taşıyor → [[JOB-140]].
- **Denenmedi:** Safari, Firefox, dokunmatik, canlı ya da izin bekleyen oturum, kart/agent rozetli satır.

QA: geçti

- panel: review → done · work.merge · 2026-12-26 23:22
