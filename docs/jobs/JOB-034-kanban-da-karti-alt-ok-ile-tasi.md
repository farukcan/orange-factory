---
title: Kanban'da kartı Alt+ok ile taşı
status: done
created: 2026-12-15
plan: PLAN-010
---

[[IDEA-004]] kararı ([[PLAN-010]]): `web/src/cards/views/Kanban.tsx`: kartın `keydown`'ında Alt+←/→ → komşu sütun, sürükle-bırakla aynı `move`.
Taşınan kart yeni sütunda yeniden mount olur: odak ona geri verilir; sonuç `aria-live` ile duyurulur.

Doğrulama: tarayıcıda bir kartı klavyeyle iki sütun ileri, bir geri taşı; dosyada sadece alan değişmiş.
