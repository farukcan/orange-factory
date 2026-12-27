---
title: Şema etiketi eklenmez, form ve tablo var olan okunur adı kullanır
status: active
created: 2026-12-27
meeting: MTG-011
---

**Karar:** [[IDEA-019]] daraltıldı. Kart formu ve tablo, önizlemenin zaten kullandığı okunur adı (`web/src/files/preview/keyLabel.ts`) ve panelin tarih biçimini kullanır. `schema.yaml`'a etiket alanı eklenmez.

**Neden:** şema biçimi, şablonlar ve kurulu projeler değişmeden sorunun çoğu çözülür. Sınırı: anahtar okunur olur ama Türkçeye çevrilmez.

**Oylama ve itirazlar:** 4-0. İlk turda architect JSON Schema'nın `title`'ını önerdi, developer ve product-manager ertelemek istedi; üçü de vazgeçti.

**Etkilediği işler:** [[JOB-172]].
