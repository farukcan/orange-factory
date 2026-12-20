---
title: "Discard: işi gizli ref'te sakla, worktree'yi force'suz sil"
status: done
created: 2026-12-20
plan: PLAN-013
---

Commit'lenmemiş iş commit'lenir, uç `refs/orange-factory/discarded/<KART>` altında kalır, worktree `--force`'suz silinir, branch
silinir, kart `work.discard` ile taşınır.

- Aynı kartın ikinci kopyası numara alır, eskisi ezilmez.
- Yarıda kesilen silme "Tamamla" ile biter; yalnız git'in silmeye başladığı (silinenden başka değişiklik olmayan) klasörde zorlanır.
