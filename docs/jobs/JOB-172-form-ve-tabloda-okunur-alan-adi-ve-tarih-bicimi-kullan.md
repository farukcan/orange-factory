---
title: Form ve tabloda okunur alan adı ve tarih biçimi kullan
status: blocked
created: 2026-12-27
plan: PLAN-021
---

Toplantı: [[MTG-011]].

Karar: [[MD-046]]. Önce [[JOB-147]] (aynı tablo).

**Yapılacak**
- Kart formu ve tablo başlıklarında ham anahtar yerine `web/src/files/preview/keyLabel.ts`; ham anahtar `title` ipucunda kalır.
- `2026-12-26T20:24:09.545Z` gibi zamanlar panelin tarih biçimiyle görünür; düzenlenen ve kaydedilen değer değişmez.
- `schema.yaml` biçimi değişmez.

**Doğrulama:** typecheck, testler ve headless deneme (açık ve koyu tema, 1440 ve 390px, TR ve EN).

**Bekliyor:** [[JOB-147]] (aynı tablo). O bitince `todo` olur.
