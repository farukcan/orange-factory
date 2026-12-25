---
title: QA agent'ına inceleme kurallarını ekle
status: done
created: 2026-12-24
plan: PLAN-017
---

Kaynak fikir: [[IDEA-007]], kapsam: [[MD-030]]. Kod değişikliği yok.

Otomatik başlayan QA'nın prompt'u "Do the work on card …" diyor (`server/work/auto-start.ts`), "incele" demiyor. Kural agent tanımına yazılır.

## Yapılacaklar

`templates/agents/qa.md` ve `.claude/agents/qa.md`'ye aynı üç kural:

1. İncelemedeki kartta işi yeniden yapma: diff'i ve kabul ölçütlerini denetle.
2. Sonucu kartın sonuna yaz: "QA: geçti" ya da "QA: kaldı" ve tekrar adımlarıyla sorun listesi. Kartın statüsüne dokunma.
3. Yeni JOB'u yalnız işin kapsamı dışındaki sorun için aç. Bugünkü "her sorunu job olarak aç" satırı buna göre değişir.

**Doğrulama:** iki dosyada kurallar aynı; `npm test` geçer. `review`'a geçen gerçek bir kartta QA'nın sonucu karta yazdığı ve statüyü değiştirmediği görülür.

**Sonrası:** yaklaşık 10 JOB'da QA'nın sonucu insanın kararıyla karşılaştırılır; otomatik merge fikri buna göre yeniden konuşulur.

- panel: todo → doing · work.start · 2026-12-24 20:06

## Sonuç (developer)

- Üç kural `templates/agents/qa.md` ve `.claude/agents/qa.md`'de; şablon render edilince ikisi birebir aynı.
- Sonuç satırı iki dilde sabit: `QA: passed` / `QA: failed`, Türkçede `QA: geçti` / `QA: kaldı`. Şablon İngilizce projelere de kuruluyor.
- `.orange-factory/config.yaml`'da `qa.md`'nin hash'i yenilendi; yoksa panel uygulanmış değişikliği bekleyen şablon güncellemesi sayardı.
- Test: 790 geçti, 1 kaldı (`cards-api.test.ts` "file events", sandbox'ta `EMFILE: too many open files, watch`).
- **Denenmedi:** gerçek bir kartta QA'nın sonucu karta yazıp statüye dokunmaması. Bu kart `review`'a geçince başlayan QA ilk deneme olur.

## QA

QA: geçti

- Kural 1, 2, 3: `templates/agents/qa.md` ve `.claude/agents/qa.md`'de var; eski "her sorunu job olarak aç" satırı kalkmış. Diff yalnız bu iki dosya ve `config.yaml`; kod değişmemiş.
- İki dosya aynı: şablon `renderTemplate` ile render edilip karşılaştırıldı, birebir. `config.yaml`'daki hash dosyanın sha256'sıyla aynı, panel bekleyen güncelleme göstermez.
- Testler: tam koşuda 789 geçti, 2 kaldı. `card-work.test.ts` `dist/` olmadığı için kaldı, build'den sonra geçti. `cards-api.test.ts` "file events" sandbox'ta `EMFILE` ile kalıyor; diff kod içermediği için bu işle ilgisi görünmüyor, ama sandbox dışında koşulmadı.
- Gerçek kart denemesi: bu inceleme. Sonuç karta yazıldı, statü `review`'da bırakıldı, yeni JOB açılmadı.
- Otomatik test eklenmedi: değişiklik yalnız agent talimatı metni.

- panel: review → done · work.merge · 2026-12-24 20:11
