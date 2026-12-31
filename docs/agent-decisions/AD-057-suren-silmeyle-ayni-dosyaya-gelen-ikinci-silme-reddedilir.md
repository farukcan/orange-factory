---
title: Süren silmeyle aynı dosyaya gelen ikinci silme reddedilir
status: active
created: 2026-12-31
session: fc3c39d7-c5a5-4547-8fc1-57b89a50dfce
agent: developer
---

[[JOB-200]] için. `server/files/remove.ts`: silinmekte olan gerçek path bellekte tutulur; o sırada gelen ikinci silme 409 alır. Silme sırasında kaybolan dosya (`ENOENT`) 404 olur.

**Gerekçe:** macOS'ta aynı dosyaya eşzamanlı iki `unlink` ikisi de başarılı dönebiliyor, `ENOENT`'e güvenilemiyor. `history.ts`'e dokunulmadı ([[JOB-197]] orada açık).

**Sınır:** yalnız silme–silme; silme ile kayıt/discard aynı milisaniyede yedek alırsa `EEXIST` hâlâ mümkün.

**Geri alma:** `deleting` kümesini kaldırmak.
