---
title: Kart oluşturma isteğine alanları ve gövdeyi ekle
status: todo
created: 2026-12-23
plan: PLAN-016
story: STORY-007
---

[[MD-025]] madde 2 ve 4'ün server tarafı.

## Yapılacaklar

1. `shared/cards.ts` `NewCardRequest`: başlığın yanına alanlar ve gövde.
2. `server/routes/cards.ts` ve `server/cards/write.ts` `newCardFile`: gelen alanlar default'ların üstüne yazılır, gövde eklenir. `created` ve id istekten alınmaz; şemada olmayan alan 400.
3. `createCard`'ın diğer çağıranları (CLI `card new`, toplantı başlatma) boş alan ve gövdeyle aynı çıktıyı versin.
4. `docs/spec.md` §3.5'i güncelle.

**Doğrulama:** `test/cards-api.test.ts`: alanlı ve gövdeli kart, bilinmeyen alan 400, `created` ezilemez, hata olunca dosya yazılmaz, `card new` çıktısı değişmez.
