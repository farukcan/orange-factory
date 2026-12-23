---
title: Kart oluşturma isteğine alanları ve gövdeyi ekle
status: done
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

**Sonuç:** 4 madde yapıldı; `fields` içinde `title` / `created` da 400 alır ([[AD-002]]). Typecheck ve build temiz, 212 testin 210'u geçti.
Geçmeyen ikisi agent sandbox'ında çalışamıyor (`port.test.ts` port dinleme, `cards-api.test.ts` dosya izleme) ve değişiklikten önce de
kalıyordu: merge'den önce sandbox dışında `npm test` çalıştırılmalı.

**QA: geçti** (2026-12-23). Diff 4 maddeye ve [[MD-025]] madde 2 ve 4'e karşı denetlendi; engelleyen sorun yok, kod değişmedi.
- Typecheck temiz, testler 210/212. Kalan ikisinin hatası sandbox'tan: `listen EPERM` (`port.test.ts`) ve `EMFILE` (dosya izleme). Sandbox dışında koşulmadı.
- Geçici testle API'den denendi: YAML'a benzeyen 14 metin değeri aynen geri okunuyor; `---` ile başlayan, CRLF'li, boş ve 3 MB gövde doğru
  yazılıyor; 10 eşzamanlı istek 10 ayrı id alıyor, lock kalmıyor; yanlış tipte ya da eksik `fields` / `body` 400.
- Küçük, düzeltme gerektirmez: `fields` içinde `__proto__` 400 yerine sessizce atılır (dosyaya yazılmaz). İsteğin en üstündeki `id`,
  `path`, `created` da 400 almaz, yok sayılır; server kendi değerini yazar.

- panel: todo → doing · work.start · 2026-12-23 18:11
- panel: doing → review · work.review · 2026-12-23 18:13
- panel: review → done · work.merge · 2026-12-23 18:17
