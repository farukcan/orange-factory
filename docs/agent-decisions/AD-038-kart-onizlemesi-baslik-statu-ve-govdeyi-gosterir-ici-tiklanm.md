---
title: Kart önizlemesi başlık, statü ve gövdeyi gösterir, içi tıklanmaz
status: active
created: 2026-12-27
session: 5eb92fa8-b219-41ea-b802-950699fe3ab8
agent: developer
---

**Karar:** [[JOB-168]]: kutuda kartın id'si, statüsü, başlığı ve gövdesinin tamamı (en çok 420×320 px, içinde kayar) görünür. Gövde `inert`: içindeki linkler tıklanmaz, Tab durağı olmaz, yeni önizleme açmaz.

**Gerekçe:** [[MTG-011]] içeriği açık bıraktı, [[MD-044]]'ün gövdesi boş. Gecikme (400 ms), klavye odağı, Esc ve dokunmatik kuralı toplantıdaki öneriden alındı. Gövde için var olan `CardBody` kullanıldı; özet üretmek yeni kod isterdi.

**Geri alma:** `web/src/files/preview/CardRefLink.tsx` içindeki `CardPeek`'i değiştir.
