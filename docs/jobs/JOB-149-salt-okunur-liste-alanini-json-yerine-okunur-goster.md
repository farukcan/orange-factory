---
title: Salt okunur liste alanını JSON yerine okunur göster
status: todo
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-039]]. Toplantı: [[MTG-010]].

**Sorun:** [[HD-021]] gibi kartlarda `options` alanı formun yarısını kaplayan ham JSON (`cards/cells.tsx`, `valueText`).

**Yapılacak:** salt okunur alanda, nesne listesi numaralı liste olsun: başlık, altında artılar ve eksiler. Tablo ve süzme metni bu işin dışında.

**Kabul**
- [ ] Kararı verilmiş HD kartında JSON işareti görünmez; başlık, artı ve eksiler okunur, hiçbir veri gizlenmez.
- [ ] `title` taşımayan nesnenin alanları da okunur görünür.
- [ ] Kaydetmek `options` alanını değiştirmez.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.
