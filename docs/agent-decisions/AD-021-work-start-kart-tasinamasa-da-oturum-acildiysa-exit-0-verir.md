---
title: work start kart taşınamasa da oturum açıldıysa exit 0 verir
status: active
created: 2026-12-25
session: c9459d6b-befa-4648-a4ba-43167767b052
agent: developer
---

[[JOB-116]]'da alındı; [[MD-032]] ve [[STORY-014]] bu durumun exit kodunu söylemiyor.

- **Karar:** oturum açıldı ama kart taşınamadıysa session id stdout'a, hata stderr'e yazılır ve komut exit 0 verir.
- **Gerekçe:** istenen iş, yani oturum, başladı. Exit 1 verilseydi script'ler komutu yeniden denerdi.

**Geri alma:** `server/commands/work-start.ts`'teki `workStartCommand`'ın dönüş değeri.
