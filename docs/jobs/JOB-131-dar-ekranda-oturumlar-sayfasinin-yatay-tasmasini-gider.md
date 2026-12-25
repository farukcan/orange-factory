---
title: Dar ekranda Oturumlar sayfasının yatay taşmasını gider
status: todo
created: 2026-12-26
---

[[JOB-129]] yapılırken görüldü; o işin kapsamında değildi.

**Adımlar:** pencereyi 390×844 yap → Oturumlar; listede boşluksuz uzun adlı bir oturum olsun.

**Olan:** sayfa yatay kayıyor (140 harflik tek kelimelik adla 320px'te 1377px, 390px'te 1307px, 700px'te 997px). Tablo (`web/src/pages/SessionsPage.tsx`) `.table-scroll` içinde değil. Kısa adlarla ölçülmedi.

**Olması gereken:** sayfa kaymaz, tablo kendi kutusunda kayar.

Aynı sarmayı almayan iki tablo daha var, taşıp taşmadıkları ölçülmedi: `files/HistoryList.tsx`, `session/context/WindowSection.tsx`.

## Doğrulama

Headless tarayıcıda 320, 390, 700px'te Oturumlar: `scrollWidth - clientWidth` = 0.
