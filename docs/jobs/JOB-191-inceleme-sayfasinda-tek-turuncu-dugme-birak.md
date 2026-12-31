---
title: İnceleme sayfasında tek turuncu düğme bırak
status: todo
created: 2026-12-31
---

[[JOB-183]] sırasında koddan okundu, denenmedi. Kural: [[KNW-004]].

**Kalan durumlar**
- İnceleme sayfası: "Geri gönder" (not doluyken) ve merge birlikte turuncu (`work/SendBack.tsx`, `work/ReviewActions.tsx`); QA "failed" notu önceden doldurur.
- Rolü olan kart sayfası: bekleyen her "Panelde devam ettir" uyarısı ile "Karar ver" birlikte; süren toplantıda oturum görünümünün düğmeleri.
- Genel bakış ve Kararlar: her karar formunun "Karar ver" düğmesi birincil.

**Doğrulama:** her durumda sayfada en çok bir turuncu düğme; typecheck, testler, görüntü.
