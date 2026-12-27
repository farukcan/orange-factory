---
title: Kart tablosunu son değişene göre sırala, kısa değerleri tek satırda tut
status: todo
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-039]]. Toplantı: [[MTG-010]].

**Yapılacak** (`cards/views/CardTable.tsx`)
- Varsayılan sıra: `updated`, yeniden eskiye.
- Id, tarih ve kart id'si gibi boşluksuz değerler ile sütun başlıkları satır kırmasın.

**Kabul**
- [ ] Tablo en son değişen kartla açılır; başlığa tıklayarak sıralama eskisi gibi çalışır.
- [ ] 1440px'te `created`, `plan`, `story` tek satır; uzun serbest metin alanı yine kırılır.
- [ ] 390px'te sayfa yatay kaymaz, tablo kendi kutusunda kayar.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.
