---
title: "Kart ve oturum listeleri: son değişen üstte, sütunda ilk 20 kart, okunur
  oturum adı"
status: active
created: 2026-12-27
meeting: MTG-010
---

**Karar**

- **Tablo:** son değişen kart üstte; id, tarih ve kısa değerler tek satırda (3-0). Statü rozeti yok (2-1).
- **Kanban:** sütunda ilk 20 kart, altında "Tümünü göster" (2-1). Boş sütun daralmaz (2-1), çünkü bırakma hedefidir. En az sütun genişliği, beş sütun 1440px'e sığacak kadar iner.
- **Oturum adı:** karttan başlatılan oturum "JOB-137 · kart başlığı" görünür, öteki uzun adlar iki satıra kısalır (3-0). Elle verilen ad ve Claude'un verdiği ad önce gelir.
- **JSON:** salt okunur liste alanları ham JSON basmaz (3-0).

**Neden:** 144 işin 142'si `done`; sütun binlerce piksel uzuyor. Tablo en eski kartla açılıyor. Oturum listesinde ad diye mutlak yol okunuyor.

**İtirazlar**
- developer: sütun kendi içinde kaysın, yalnız CSS yeter; boş sütun daralsın. Ötekiler iç içe kaydırma istemedi.
- designer: nötr statü rozeti olsun. Ötekiler renksiz rozetin düz metne bir şey katmadığını söyledi.

**Etkilediği işler:** [[JOB-147]], [[JOB-148]], [[JOB-146]], [[JOB-149]].
