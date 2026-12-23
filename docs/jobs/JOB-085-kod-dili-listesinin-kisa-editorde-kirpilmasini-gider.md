---
title: Kod dili listesinin kısa editörde kırpılmasını gider
status: todo
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-078]] QA'inde bulundu. Editörü kısa bir kapta (yeni kart formu gibi) etkiler.

**Adımlar:** gövde `a`, kısa bir kod bloğu, `b` olsun; editör içeriği kadar yüksek. Dil düğmesine ("Dil: ts") bas.

**Olan:** liste 472px yüksek ve metnin içinde durur. `.visual-editor` onu keser: arama kutusu ve bir iki dil görünür, gerisi için editörün kendisi kaydırılır. Chromium'da 390px genişlikte görüldü.

**Olması gereken:** arama kutusu ve listenin birkaç satırı görünür, liste kendi içinde kayar.

## Yapılacaklar

1. Listeye küçük bir en çok yükseklik ver (`web/src/styles/visual-editor.css`); yetmezse `/` menüsündeki gibi ekrana sabitle ([[AD-006]]).

**Doğrulama:** aynı adımlar 1100 ve 390px'te; klavyeyle ara, Tab, Enter, Esc hâlâ çalışıyor.
