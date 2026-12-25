---
title: Tarif, süreç grubu boşalınca biter; panel kapanınca SIGKILL alır
status: active
created: 2026-12-25
session: 361f3b2b-a237-4253-98c2-a39e2b9cd55e
agent: developer
---

[[JOB-102]]'de alındı; [[SPEC-006]] "Çalıştırma"nın uygulama ayrıntısı.

- **Bitiş:** `just` çıksa da tarifin arkada bıraktığı süreç yaşıyorsa tarif "çalışıyor" görünür ve durdurulabilir. Bitti denseydi o süreç panelden durdurulamaz, panel kapanınca da geride kalırdı.
- **Panel kapanışı:** 5 saniyelik SIGTERM süresi yok, doğrudan SIGKILL. `worktree.setup` da böyle; Ctrl+C bekletmez. Bedeli: tarifin kendi temizliği (`trap`) bu yolda çalışmaz, Durdur'da çalışır.

**Geri alma:** `server/recipe-runs.ts`'teki `settle` (bitiş), `server/process-group.ts`'teki `killAll` (kapanış).
