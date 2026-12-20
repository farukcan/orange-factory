---
title: index.yaml'daki bilinmeyen anahtarı hata yerine uyarı yap (HD-008)
status: done
created: 2026-12-21
---

[[HD-008]] seçenek 1'in ilk adımı: panel sürümsüz çalışıp yeni anahtar (`badge`, `work.agents`, `work.auto`) yazınca, pin'li eski CLI sınıfı "broken" sayıp `card new`'u düşürüyordu (`index.yaml` şeması `.strict()`).

- `server/cards/classes.ts`: `unrecognized_keys` sorunları hata değil uyarı; anahtarlar atılıp yeniden parse edilir. Diğer sorunlar hata kalır. `CardClass.warnings` eklendi (`shared/cards.ts`).
- `server/commands/validate.ts`: `warning:` satırı basar, exit kodu değişmez.
- Bedel: `work.begin` gibi yazım hatası artık hata değil uyarı ([[HD-008]]); panel uyarıyı göstermez, yalnız `validate`.
- Dokümanlar: `docs/spec.md` §3, [[SPEC-003]] "Kart statüsü".

**Doğrulama:** `test/cards.test.ts` (üst ve iç anahtar uyarısı, gerçek hata hâlâ hata, bilinen dosyada uyarı yok), `test/card-work.test.ts` güncellendi.
typecheck temiz, `vitest` 191/191, build temiz. Etkisi yalnız bu değişikliği içeren sürümden sonra başlar: 0.1.2 ve öncesi hâlâ `badge`'i reddeder; pin yeni sürüme çekilince düzelir.
