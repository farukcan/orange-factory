---
title: QA kalınca işi bir kez kendiliğinden geri gönder
created: 2026-12-27
plan: PLAN-021
story: STORY-018
status: blocked
---

Toplantı: [[MTG-011]].

Karar: [[HD-022]]: evet, en çok **1** dönüş. Developer düzeltir, QA bir kez daha bakar, yine kalırsa sıra insanda. [[HD-007]]'nin "her aşama zincirde en çok bir kez" kuralının yalnız bu kısmı değişir.

Önce [[JOB-164]] (`qa` alanı).

**Yapılacak**
- `server/work/auto-start.ts`: QA turu hatasız biter, `qa: failed` ise ve `send_back` hedefi `auto` listesindeyse kart geri gönderilir, developer aynı worktree'de QA'nın sorunlarını düzeltmek üzere başlar. Sonra QA yeniden başlar.
- Var olan `sendBack` olduğu gibi çağrılmaz: zinciri sıfırlar, sınır işlemez. Sayaç zincirle taşınır.
- "Agent başlattı" işareti yeni oturumlara geçer ([[HD-021]]).
- Sınır dolunca kart `review`'da kalır ve nedeni karta yazılır (`- panel: …`).
- Akış sayfasında `doing` satırında bu davranışı anlatan kısa ipucu.
- [[SPEC-004]] ve `docs/spec.md` güncellenir.

**Kabul**
- Hata ile biten ya da durdurulan turda ve sonuç yokken dönüş olmaz.
- `auto`'da geri dönüş aşaması yoksa davranış bugünkü gibidir.
- Merge hiçbir durumda kendiliğinden olmaz.

**Doğrulama:** `test/auto-start.test.ts`'te sınır, hata, durdurma ve sonuçsuz tur; typecheck ve testler.

**Bekliyor:** [[HD-026]], uçtan uca deneme ([[JOB-179]]) geçene dek başlamaz. İptal değil; deneme geçince `todo` olur.
