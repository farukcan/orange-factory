---
title: Önizlemedeki görseli lightbox'ta aç
status: done
created: 2026-12-15
plan: PLAN-010
---

[[IDEA-001]] kararı ([[PLAN-010]]): `web/src/files/preview/MediaView.tsx`: görsel bir düğme olur, tıklanınca `ModalFrame` içinde büyük açılır;
markdown, kart galerisi ve insan kararı formu aynı bileşeni kullandığı için hepsine gelir.

Doğrulama: tarayıcıda bir görseli aç, Esc ve arka planla kapat; video/ses değişmemiş.

İnsan kararı formunda galeri seçeneğin `<label>`'ından sonra durur: büyütme düğmesi label içinde olamaz, görsele
tıklamak seçeneği seçmezdi. Markdown linkindeki görsel düz kalır, tıklama linke gider.
