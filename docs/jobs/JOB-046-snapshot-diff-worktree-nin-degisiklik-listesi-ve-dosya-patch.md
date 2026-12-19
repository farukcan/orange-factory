---
title: "Snapshot diff: worktree'nin değişiklik listesi ve dosya patch'i"
status: done
created: 2026-12-19
plan: PLAN-012
---

[[MD-017]]: worktree'nin snapshot tree'si geçici index ile alınır (gerçek index'e dokunulmaz, untracked dahil, ignore'lu
hariç) ve base ile ayrıldığı commit'e göre karşılaştırılır.

- Liste: yol, rename'in eski yolu, harf, +/−, iki tarafın boyutu, yalnız satır sonu değişikliği.
- Patch dosya başına, aynı snapshot'tan; 512 KB sınırı kalır. Gizli yolların (`.env*`) içeriği verilmez.

Doğrulama: binary, `-diff`, silinen, rename, untracked, symlink, CRLF ve `é` içeren yol testleri; `renameLimit` uyarısı hata değil.
