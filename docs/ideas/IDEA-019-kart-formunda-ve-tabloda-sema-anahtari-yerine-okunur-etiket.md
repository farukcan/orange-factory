---
title: Kart formunda ve tabloda şema anahtarı yerine okunur etiket
status: accepted
created: 2026-12-27
---

[[MTG-010]]'dan (designer).

**Sorun:** kart formu ve tablo başlıklarında `DECIDED_AT`, `OPTIONS` gibi ham şema anahtarları, `2026-12-26T20:24:09.545Z` gibi ham zaman yazıyor.

**Öneri:** `schema.yaml` alanına opsiyonel etiket; form ve tablo onu gösterir. Zaman damgası panelin biçimiyle yazılır.

**Maliyet:** orta. Şema biçimini, şablonları ve kurulu projeleri etkiler.

## Toplantı sonucu ([[MTG-011]])

Daraltıldı: şemaya etiket eklenmez, var olan okunur ad kullanılır. [[MD-046]], [[JOB-172]].
