---
title: "Geri gönder: not, hedef oturum ve work.send_back"
status: done
created: 2026-12-19
plan: PLAN-012
---

[[MD-014]], [[MD-015]]: inceleme notu tek mesaj olarak gider.

- Hedef: worktree'nin oturumlarından biri (varsayılan son; kapalıysa devam ettirilir) ya da agent seçilerek aynı
  worktree'de yeni oturum.
- Worktree'de boşta bekleyen başka oturum kapatılır; çalışan varsa 409.
- Mesaj gidince `work.send_back` uygulanır.
