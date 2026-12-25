---
title: Dar ekranda sidebar sayfanın üstüne geçer
status: active
created: 2026-12-25
session: 199dc6b1-491b-4729-aa9a-5669c6e1295f
agent: developer
---

[[JOB-127]]'de alındı.

- **Karar:** 760px ve altında sidebar sayfanın yanında değil üstünde durur: en çok `36vh`, kendi içinde kayar. Bütün sayfalar için geçerlidir.
- **Neden:** 390px'te 232px'lik sidebar sayfaya 79px bırakıyordu. Dosyalar'ı ve kart detayını tek sütuna indirmek bunu tek başına çözmez.
- **Seçilmeyen:** açılır kapanır menü. Daha az yer kaplar ama yeni düğme, durum ve klavye davranışı ister; işin kapsamında değildi.
- Dosyalar ve kart detayı 1100px ve altında tek sütundur; inceleme sayfası da aynı genişlikte iner.

**Geri alma:** `web/src/styles/base.css` sonundaki `@media (max-width: 760px)` bloğu silinir.
