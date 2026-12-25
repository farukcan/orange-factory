---
title: kartlar worktree-merge yapılmadan done yapılmamalı
status: accepted
created: 2026-12-23
---

**Sorun:** Bazen kartlar worktree-merge yapılmadan done yapılmıyor, bu merge edilmesin unutulmasına sebep olabilir çözüm bulunmalı

## Detay ([[MTG-007]])

Metin kendi içinde çelişiyor ("done yapılmıyor"); toplantı başlığı esas aldı: merge edilmeden `done` olan kart unutuluyor.

**Sorun:** panel kartı yalnız merge'de `done` yapar, ama insan ya da agent da `done` yapabilir. O zaman worktree açık kalır ve hiçbir yerde görünmez.

**Öneri:** engellemek yerine işaret: "Worktree hâlâ açık: merge et ya da at" ([[MD-027]]). Agent kartı doğrudan dosyaya yazdığı için engel zaten delik kalırdı.

**Maliyet:** küçük. Hikâye: [[STORY-010]], iş: [[JOB-095]].
