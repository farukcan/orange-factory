---
title: Prompt şablonları kart sınıfını ekle
status: blocked
created: 2026-12-27
plan: PLAN-021
story: STORY-021
---

Toplantı: [[MTG-011]].

Karar: [[MD-045]].

**Yapılacak**
- `docs/prompts` sınıfı ve `templates/cards/{tr,en}/prompts`: `schema.yaml` (başlık, `for`), `index.yaml`, `index.md`.
- Sınıf isteğe bağlı: kurulu projeler olduğu gibi çalışır.
- Bu projeye bir örnek şablon kartı; `docs/spec.md` güncellemesi.

**Doğrulama:** `validate docs` temiz; şablon kartı panelden oluşturulur; Init ile yeni projede sınıf gelir; testler.

**Bekliyor:** [[HD-026]], uçtan uca deneme ([[JOB-179]]) geçene dek başlamaz. İptal değil; deneme geçince `todo` olur.
