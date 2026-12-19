---
title: "Worktree katmanını ekle: klasör, branch, kurulum ve oturum listesi"
status: done
created: 2026-12-17
plan: PLAN-011
---

- `worktreeDir(card)`: `~/.orange-factory/worktrees/<klasör adı>-<yol hash'i>/<KART>` ([[MD-020]]).
- `git worktree add` + `of/<KART>` branch'i + `ofbase` ayarı + `worktree.setup`; kurulum hata verirse worktree kalmaz.
- Git çalıştırıcısı klasör başına: kuyruk anahtarı klasör.
- Oturumun klasörü tek yerden: spawn, transcript, hesap değiştirme, kontrol probu, mesaj teslimi ([[MD-011]]).
- Oturum listesi bütün worktree'leri kapsar; `of/` dışındakiler ve terminal oturumları salt okunur.

Doğrulama: geçici git repo'suyla test (ekle, tekrar kullan, kurulum hatası, git olmayan klasör).
