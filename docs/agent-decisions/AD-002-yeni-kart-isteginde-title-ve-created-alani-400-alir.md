---
title: Yeni kart isteğinde title ve created alanı 400 alır
status: active
created: 2026-12-23
session: b766e291-ebb4-481c-beb1-e1081373589b
agent: developer
---

**Karar:** `/api/cards/new` isteğinin `fields`'ında `title` ya da `created` varsa sessizce yok sayılmaz, bilinmeyen alan gibi
400 döner ([[JOB-070]], [[MD-025]] madde 4).

**Gerekçe:** Yok saymak, gönderenin değeri yazıldı sanmasına yol açar. Başlığın tek yeri isteğin `title`'ı; iki yerde olursa
hangisinin geçerli olduğu belirsiz kalır.

**Geri alma:** `server/cards/write.ts` `newCardFile` içindeki `refused` süzgecinden `title` ve `created` koşulu çıkarılır.
