---
title: "Worktree oturumunu koru: Edit guard, sandbox ve hook'lar"
status: done
created: 2026-12-17
plan: PLAN-011
---

- `edit-guard.mts`: ana klasörde yalnız kart klasörleri, worktree'de kart klasörleri hariç her yer ([[MD-012]]).
- Sandbox ayarı `--settings` ile: kart klasörleri yazılabilir, ana klasörün `HEAD` / `index` / base ref'i yazılamaz.
- Inbox hook'u mutlak ana klasör yoluyla; worktree'ye dosya yazılmaz.
- Sandbox denemesi ölçütleri [[SPEC-003]] "Aşamalar"da; sonuç oraya yazılır.

Doğrulama: guard için test (symlink, `..`, büyük/küçük harf, hata durumunda red), gerçek oturumla sandbox denemesi.
