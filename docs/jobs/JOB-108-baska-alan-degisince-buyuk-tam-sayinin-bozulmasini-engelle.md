---
title: Başka alan değişince büyük tam sayının bozulmasını engelle
status: done
created: 2026-12-24
plan: PLAN-016
---

[[JOB-088]] QA'inde bulundu; o işten önce de vardı. Sessiz veri kaybı, ama yalnız 2^53'ten büyük tam sayılarda (tırnaksız uzun id'ler).

**Tekrar:** `withFields("---\nid: 12345678901234567890\nx: 1\n---\n", {x: 2})`

**Olan:** dokunulmayan `id` `12345678901234567000` olarak yazılır.

**Olması gereken:** dokunulmayan alanın değeri değişmez.

**Yer:** `shared/markdown.ts`, `withFields`. Kart formu, özellik satırları ve panelin statü değişiklikleri bunu kullanır.

**Doğrulama:** `withFields` testi: büyük tam sayı başka alan değişince aynı kalır; `1.10`, `0x1F` ve normal sayıların değeri de.

- panel: todo → doing · work.start · 2026-12-25 00:51

**Yapıldı** (`shared/markdown.ts`): metinden okunan sayı, yazarken kaynağındaki hâliyle yazılır; değiştirilen alan yeni değeriyle. Liste içindeki sayılar, çok basamaklı ondalıklar, `0x1F` ve `1e3` de olduğu gibi kalır (önceden `0x1f` gibi biçim değişiyordu).

Testler `test/properties.test.ts`'te: kartın kriterleri ve boş ya da tırnaklı alana sayı yazmak (`a:` → `0`).

Typecheck temiz, testler 822/824. Kalan ikisi bu değişiklik olmadan da düşüyor: `cards-api.test.ts` dosya izleme (sandbox, EMFILE) ve `card-work.test.ts` CLI testi. Merge'den önce build ve sandbox dışında `npm test`.

**Denenmedi:** arayüz build'i (sandbox) ve gerçek tarayıcı.

**Bilinen sınır:** panel büyük sayıyı ekranda hâlâ yuvarlanmış gösterir; o alanın kendisi düzenlenirse yeni değer de 2^53 sınırına tabidir.

**QA: geçti** (2026-12-25)

- **Kriterler:** kartın tekrar adımı artık `id: 12345678901234567890` yazıyor. `1.10`, `0x1F` ve normal sayılar da aynı kalıyor.
- **Kenar durumlar:** eski kodla yan yana karşılaştırıldı: iç içe map ve liste, anchor/alias, `!!int`, sayı olan alan adı, `+5`, `007`, `.inf`, `1E+400`, CRLF. Değişmeyen sayıların hepsi yazıldığı gibi kaldı.
- **Rastgele deneme:** 30.000 frontmatter'da değişmeyen sayının metni korundu, değiştirilen alan yeni değeriyle okundu.
- **Test:** teste iç içe alan ve sayı olan alan adı eklendi; bu test eski kodda düşüyor, yenide geçiyor.
- **Build ve testler:** typecheck temiz. Server ve arayüz build'i sandbox'ta geçti (vite `--configLoader runner` ile). Build varken `card-work.test.ts` de geçiyor. Kalan tek hata `cards-api.test.ts` dosya izleme (sandbox, EMFILE); eski kodda da düşüyor.

**Denenmedi:** gerçek tarayıcı; sandbox dışında `npm test`.

**Küçük notlar** (engel değil):
- Aynı listede 2^53'ten büyük ve aynı sayıya yuvarlanan iki öğe varsa (`…890`, `…891`) panel onları ayırt edemez: birincisi silinince dosyada birincisi kalır, ikincisi gider. Önceden kalan öğe de bozuluyordu.
- Bir alana zaten sahip olduğu değer yazılırsa biçimi sadeleşir (`True` → `true`, `~` → `null`); değer aynı kalır.

- panel: review → done · work.merge · 2026-12-25 01:06
