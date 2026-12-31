---
title: Koyu temada aktif menü tam çerçeveyle işaretlenir; Agent & Skill ikonu Puzzle
status: active
created: 2026-12-31
agent: developer
session: a1a88a37-bc3b-48a3-9e15-76ffcd27f33d
---

**Karar** ([[JOB-187]])
- Koyu temada aktif menü ve sekme: `--active-mark` 1px turuncu tam çerçeve (yalnız `--fill` zemini soluk kalıyor). Odak satırı da aynı.
- Geçersiz kart satırı uyarı zemini alır; araç hatası ve Init bandı 1px tam çerçeve; arama sonucu `--tint` zemin.
- Agent & Skill menü ikonu `Puzzle`.
- Init menüde olmadığı için başlığı `initTitle` ("Projeyi kur"). Genel bakış'taki bölüm başlığı "Hesaplar" (`navAccounts`).

**Gerekçe:** [[KNW-004]] sol vurguyu yasaklıyor; `Bot` Agent kararları'nda kullanılıyor.

**Geri alma:** ilgili CSS satırını ya da ikon importunu değiştirmek yeter.
