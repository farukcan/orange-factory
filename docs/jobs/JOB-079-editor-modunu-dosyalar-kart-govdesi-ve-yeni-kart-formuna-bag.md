---
title: Editör modunu Dosyalar, kart gövdesi ve yeni kart formuna bağla
status: todo
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-077]]'den sonra; yayından önce [[JOB-078]], [[JOB-080]] ve [[JOB-081]] de bitmeli.

## Yapılacaklar

1. `ModeToggle` üç mod: Editör / Önizleme / Kaynak. Varsayılan Önizleme (yeni kartta bugünkü gibi Kaynak), son seçim hatırlanır. Agent ve skill dosyalarında Editör yok.
2. `FileBody` (Dosyalar'daki `.md`) ve `BodyEditor` (kart detayı, yeni kart formu) Editör modunu gösterir. Frontmatter ile baş ve sondaki boş satırlar editöre verilmez.
3. İlk değişiklikte "kaydedilmemiş"; markdown Kaydet, ⌘S ve mod değişiminde alınır, son yazılan harfler kaybolmaz (Crepe'in dinleyicisi 200 ms bekliyor).
4. Temizken dosya diskte değişirse editör yenilenir; kaydedilmemiş düzenleme varsa çakışma uyarısı çıkar.
5. Editör yüklenemezse hata kutusu; metin Kaynak'ta durur (`PreviewBoundary` gibi).
6. `docs/spec.md`'yi güncelle.

**Doğrulama:** [[STORY-008]] ölçütleri tarayıcıda, açık ve koyu temada; üç mod arasında gidip gelince düzenleme kaybolmuyor.
