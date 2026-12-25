---
title: Kod dili listesi ekrana sabit, yerini CSS anchor ile düğmesinden alır
status: active
created: 2026-12-24
session: 6b4f3ec5-263b-4394-965e-2662c6181ed8
agent: developer
---

[[AD-006]]'nın devamı, [[JOB-085]]'te alındı.

- **Karar:** kod bloğunun dil listesi `position: fixed`; yerini CSS anchor ile dil düğmesinden alır. Altta yer yoksa üste açılır, metin kayınca düğmeyi izler, düğme görünmez olunca gizlenir. Liste en çok 200px (alçak ekranda `30dvh`).
- **Neden:** yalnız yüksekliği kısmak yetmiyordu: 192px'lik editörde düğmenin altında yaklaşık 105px kalıyor. Crepe'in bu listeye konum ayarı yok; anchor JS istemiyor.
- **Sınır:** anchor desteklemeyen tarayıcıda liste metnin içinde kalır, yalnız kısalır.

**Geri alma:** `web/src/styles/visual-editor.css`'teki `@supports (anchor-scope…)` bloğu; dosya biçimine etkisi yok.
