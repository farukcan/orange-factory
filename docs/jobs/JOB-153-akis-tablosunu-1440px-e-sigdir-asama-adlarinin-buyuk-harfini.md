---
title: Akış tablosunu 1440px'e sığdır, aşama adlarının büyük harfini düzelt
status: doing
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-040]]. Toplantı: [[MTG-010]].

**Yapılacak** (`flow/FlowEditor.tsx`, `styles/cards.css`)
- Tablo 1440px'e sığsın: hücre boşluğunu azalt, başlıklar kırılabilsin. `select` en uzun seçeneği göstermeye devam etsin (`cards.css:59` notu).
- Aşama adları ve İngilizce terimler Türkçe kuralla büyütülüyor: "ACTİVE", "DİSCARD". Ada `lang="en"` ver ya da yazıldığı gibi göster (kanban böyle yapıyor).

**Kabul**
- [ ] 1440px'te her sınıfın tablosu yatay kaymaz. Sığmazsa nedeni ve ölçüsü buraya yazılır.
- [ ] Türkçe panelde "ACTİVE" ve "DİSCARD" görünmez.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-30 23:37
