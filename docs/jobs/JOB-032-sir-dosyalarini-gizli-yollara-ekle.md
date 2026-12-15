---
title: Sır dosyalarını gizli yollara ekle
status: done
created: 2026-12-15
plan: PLAN-009
---

[[IDEA-003]] kararı ([[PLAN-009]]): `server/files/paths.ts` gizli ad kuralına sır dosyaları eklenir. Ağaç,
dosya API'si, `/files`, canlı olaylar ve Git sayfası aynı kuralı kullandığı için başka yere dokunulmaz.

Doğrulama: `test/paths.test.ts` yeni adlar; panelde `/files/x.pem` 403.

Review'da çıkan eski açık da kapandı: sır dosyası görünür bir ada taşınıp değiştirilince (`x.key` → `x.key.old`)
silinen satırlar commit diff'inde ve staged diff'te görünüyordu. `server/git/log.ts` dosya listesini rename'siz
alıyor, `server/git/diff.ts` eski yolu gizliyse reddediyor; `test/git-log.test.ts`.
