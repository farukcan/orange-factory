---
title: Oturumlar arası arama spec'siz başlamayacak, kart görünümleri milestone
  olmayacak
status: active
created: 2026-12-14
meeting: MTG-001
---

**Karar:**

- Oturumlar arası arama, kapsamını netleştiren kısa bir spec olmadan geliştirilmeyecek. Başlangıç varsayımı: başlık ve kullanıcı mesajları, index yok.
- Kart görünümü iyileştirmeleri ayrı milestone olmayacak; IDEA-004 gibi küçük işler araya alınacak.
- Toplantının önerdiği sıra: npm yayını, sonra arama, sonra kart görünümleri. Son seçim insanın: [[HD-001]].

**Gerekçe:** Arama spec'te yok ve transcript'ler büyük (architect ölçümü: 2 hesapta 2,7 GB). Kart tablosunda filtre ve sort, kanban'da drag zaten var; somut şikayet yok.

**İtirazlar:** architect tur 1'de (b) > (c) dedi, tur 2'de dar kapsam ve spec şartıyla (c) > (b) görüşüne katıldı.

**Etkilediği işler:** M5 sonrası sıralama, IDEA-004, IDEA-005.
