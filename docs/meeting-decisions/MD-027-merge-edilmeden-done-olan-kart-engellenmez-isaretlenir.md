---
title: Merge edilmeden done olan kart engellenmez, işaretlenir
status: active
created: 2026-12-24
meeting: MTG-007
---

**Karar:** Kartın `done` yapılması hiçbir yolda engellenmez. Kart merge'ün hedef aşamasındaysa ve worktree'si hâlâ açıksa panel kalıcı bir işaret gösterir: **"Worktree hâlâ açık: merge et ya da at"**.

- **Koşul:** kartın statüsü sınıfın `work.merge` haritasındaki hedeflerden biri **ve** kartın worktree'si diskte (`present`). Statü adı panel koduna girmez ([[MD-015]]).
- **Yer:** kanban kartında rozet, kart sayfasında İncele'ye giden uyarı. İkon ve metin birlikte, yalnız renk değil.
- **Tek metin:** "merge edilmemiş iş var" ile "boş worktree" ayrılmaz; metin iki durumda da doğru eylemi söyler, ayrıntı İncele ekranında.
- **Taşırken ek onay yok.**

**Gerekçe:** Kart üç yoldan `done` olur: panel (merge), insan (kanban, form), agent (dosyaya doğrudan yazar). Engel ya da onay üçüncüsünü yakalamaz, işaret üçünü de kapsar. [[SPEC-004]] de "geçişler zorlanmaz" der. Canlı örnek: [[JOB-072]] `done`, worktree'si açık, ama branch'inde merge edilecek bir şey yok; engel bu meşru durumu da durdururdu.

**İtirazlar:** product-manager iki ayrı işaret istedi; ayrım her açık worktree için git sorgusu gerektirdiğinden vazgeçti.

**Etkilediği işler:** [[JOB-095]], [[STORY-010]].
