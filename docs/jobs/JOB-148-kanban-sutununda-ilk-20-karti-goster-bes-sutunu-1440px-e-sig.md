---
title: Kanban sütununda ilk 20 kartı göster, beş sütunu 1440px'e sığdır
status: todo
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-039]]. Toplantı: [[MTG-010]].

**Sorun:** `done` sütunu 142 kartla uzuyor ve 1440px'te sağdan kesik.

**Yapılacak** (`cards/views/Kanban.tsx`, `styles/cards.css:29`)
- Sütunda ilk 20 kart; fazlası varsa "Tümünü göster · 142". Başlıktaki sayı toplam kalır.
- En az sütun genişliğini beş sütun sığacak kadar indir (hesap: alan yaklaşık 1129px, 210px yeter; ölç).

**Kabul**
- [ ] 1440px'te beş sütun yatay kaydırmasız görünür.
- [ ] Taşınan kart hedef sütunda görünür kalır.
- [ ] Alt+←/→ ile taşımadan sonra odak kartta kalır; "Tümünü göster" klavyeyle çalışır.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.
