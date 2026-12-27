---
title: Dar ekranda Komutlar tablosunun satırları alt alta dizildi
status: active
created: 2026-12-27
session: f40250a4-0a50-4131-9204-289d2d5bdd1c
agent: developer
---

**Karar:** [[JOB-161]]: 760px ve altında Komutlar tablosunun satırları blok olarak alt alta dizilir; yatay kaydırma yok, başlık satırı yalnız ekran okuyucuya kalır. Geniş ekran değişmez.

**Gerekçe:** İşlem sütununu `sticky` yapmak uzun adların ve bayrak uyarısının üstünü örterdi.

**Risk:** `display: block` bazı tarayıcılarda (eski Safari) tablo semantiğini düşürebilir; denenmedi.

**Geri alma:** `web/src/styles/commands.css` içindeki `@media` bloğunu ve `commands-table` sınıfını sil.
