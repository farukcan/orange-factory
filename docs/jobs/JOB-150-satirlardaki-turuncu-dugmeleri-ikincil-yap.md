---
title: Satırlardaki turuncu düğmeleri ikincil yap
status: doing
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-041]]. Toplantı: [[MTG-010]].

**Yapılacak**
- Komutlar'da satırdaki "Çalıştır" (`commands/RecipeTable.tsx`), Agent & Skill'de "Uygula" ve "Tümünü uygula" (`agents/TemplateUpdates.tsx`) ikincil olsun.
- "Şablon güncellemeleri" kapalı gelsin: tek satır özet, sayı ve "Tümünü uygula". Bugün 25 satır asıl listeyi ekran dışına itiyor.
- Bitmiş kartta "Başlat" ikincil olsun, kaldırılmasın (`work/WorkPanel.tsx`). "Bitmiş", sınıfın akışından okunmalı; statü adı koda yazılmasın.
- Git'teki "oturum çalışıyor" uyarısı yeşil yerine uyarı renginde olsun (`pages/GitPage.tsx:43`). `.notice` başka yerlerde de kullanılıyor, onlar değişmesin.

**Kabul**
- [ ] Komutlar ve Agent & Skill'de sayfa başına en çok bir turuncu düğme var.
- [ ] "Yerelde değişti" uyarısı kapalı özetten de anlaşılır.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-30 23:38
