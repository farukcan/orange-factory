---
title: Terminal oturumunda bittiği kesin olan arka plan işlerini gösterme
status: active
created: 2026-12-24
session: ac93ecf1-60b4-4c67-a50e-3b9447b2816f
agent: developer
---

[[JOB-089]]'da alındı.

- **Karar:** terminal oturumunda bitiş işareti olmayan iş "bitişi görülmedi" diye gösterilir, ama iki durumda hiç gösterilmez: `timeoutMs` süresi dolan (persistent olmayan) Monitor ve oturumu şu an açık tutan Claude Code process'inden önce başlamış iş.
- **Neden:** süresi dolan Monitor `<status>` taşımayan bir "expired" olayı yazıyor; bitiş işareti beklenirse satır oturum kapanana kadar kalır. `--resume` ile açılan oturumda da önceki process'in işleri kalırdı. Metni aramak yerine süre ve `sessions/<pid>.json`'daki `startedAt` kullanıldı.
- **Sınır:** alanlar belgelenmemiş. `startedAt` yoksa eski process'in işleri de "bitişi görülmedi" diye görünür.

**Geri alma:** `server/sessions/background.ts`'te `terminalBackground` içindeki filtre.
