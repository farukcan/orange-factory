---
title: Kart ve Git sayfalarında tek turuncu düğme bırak
status: todo
created: 2026-12-30
---

[[MD-041]]: sayfa başına en çok bir birincil (turuncu) düğme, dialog'lar hariç. [[JOB-150]] yalnız Komutlar, Agent & Skill ve bitmiş kartı kapsadı; QA'da kalanlar:

**Yeniden üretme**
1. Todo durumundaki bir iş kartını aç, gövdede bir şey değiştir: "Kaydet" ve "Başlat" birlikte turuncu.
2. Git sayfasında push edilecek commit ve stage'de dosya varken: "Push" ve "Commit" birlikte turuncu (`git/BranchBar.tsx`, `git/CommitBox.tsx`).
3. Yarım kalmış merge'ü olan kart sayfası: "Başlat" ve bitirme düğmesi birlikte turuncu olabilir (`work/CloseButton.tsx`; koddan okundu, denenmedi).

1 ve 2 için disabled olmayan hâli koddan çıkarıldı; kopya projede disabled hâlde iki birincil sınıf görüldü.

**Olması gereken:** her durumda sayfada tek turuncu düğme; hangisinin birincil kalacağı işte belirlenir.
