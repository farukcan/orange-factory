---
title: M14 · justfile komutları panelde
status: planned
created: 2026-12-24
---

Özellik: [[FEAT-013]]. Tasarım: [[SPEC-006]], insan onayı [[HD-016]] (2026-12-24): komutlar yalnız ana klasörde çalışır.

Sırayla yapılır, her iş öncekine dayanır:

1. [[JOB-101]]: port ölçümü, tarifleri okuma, liste sayfası.
2. [[JOB-102]]: çalıştırma, canlı çıktı, durdurma.
3. [[JOB-103]]: parametre modalı ve `[confirm]`.

```mermaid
flowchart LR
  a["JOB-101 liste"] --> b["JOB-102 çalıştır"] --> c["JOB-103 modal"]
```

[[PLAN-017]] ile bağımlılığı yok; hangisinin önce yapılacağı insanın seçimi. Aynı anda tek plan `active` olabilir.

**Bitti tanımı:** [[SPEC-006]]'nın 8 kabul ölçütü denenmiş; typecheck, test, build ve `validate docs` temiz; `docs/spec.md` güncel.
