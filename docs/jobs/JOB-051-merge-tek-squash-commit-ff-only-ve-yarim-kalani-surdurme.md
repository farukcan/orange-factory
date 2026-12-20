---
title: "Merge: tek squash commit, ff-only ve yarım kalanı sürdürme"
status: done
created: 2026-12-20
plan: PLAN-013
---

[[MD-013]] sırası: worktree'yi commit'le → `refs/orange-factory/merged/<KART>` → base'i worktree'ye al → squash commit →
ana klasör `--ff-only` → `work.merge` → worktree ve branch silinir.

- Her adımdan sonra panel ölse de aynı işlem kaldığı yerden biter, veri kaybı olmaz.
- Conflict yalnız worktree'de çıkar. Ana klasör başka branch'teyse ya da kirli dosyalar yoldaysa hiçbir şey değişmez.
- Ana klasördeki ignore'lu dosyanın üstüne yazılmaz.
- İki eşzamanlı merge sırayla yapılır.
