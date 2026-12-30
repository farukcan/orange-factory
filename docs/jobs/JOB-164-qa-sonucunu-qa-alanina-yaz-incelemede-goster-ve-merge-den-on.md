---
title: QA sonucunu qa alanına yaz, incelemede göster ve merge'den önce uyar
status: doing
created: 2026-12-27
plan: PLAN-021
story: STORY-018
---

Toplantı: [[MTG-011]].

Karar: [[MD-042]].

**Yapılacak**
- Bu projenin JOB şemasına ve `templates/cards/{tr,en}/jobs` şablonuna opsiyonel `qa: passed | failed`.
- `.claude/agents/qa.md` ve `templates/agents/qa.md`: QA sonucu alana da yazar.
- Panel QA oturumunu başlatırken (elle ya da kendiliğinden) alanı siler. Hangi aşamanın QA olduğu statü adıyla koda yazılmaz ([[MD-015]]).
- İnceleme ekranı sonucu gösterir; `failed` ise Merge onay ister, Geri gönder notu hazır gelir.
- `docs/spec.md` ve [[SPEC-004]] güncellenir.

**Kabul:** [[STORY-018]] ölçütleri.

**Doğrulama:** alan silme ve uyarı kuralı için birim testi; typecheck, testler ve headless deneme (açık ve koyu tema, 1440 ve 390px, TR ve EN).

- panel: todo → doing · work.start · 2026-12-30 23:38
