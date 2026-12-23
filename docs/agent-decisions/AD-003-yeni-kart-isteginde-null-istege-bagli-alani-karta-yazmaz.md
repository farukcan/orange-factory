---
title: Yeni kart isteğinde null, isteğe bağlı alanı karta yazmaz
status: active
created: 2026-12-23
session: 6732788d-98d3-47a3-8355-fa1513776214
agent: developer
---

**Karar:** `/api/cards/new` isteğinin `fields`'ında `null` gelen isteğe bağlı alan karta yazılmaz, default'u da konmaz.
Zorunlu alan `null` gelirse eskisi gibi boş yazılır ([[JOB-071]], [[MD-025]] madde 4).

**Gerekçe:** Formda default'u olan isteğe bağlı bir alan boşaltılınca, alan hiç gönderilmezse server default'u geri yazardı;
kart formda görünenden farklı olurdu.

**Geri alma:** `server/cards/write.ts` `newCardFile` içindeki `null` koşulu ve `test/cards-api.test.ts`'teki testi silinir.
