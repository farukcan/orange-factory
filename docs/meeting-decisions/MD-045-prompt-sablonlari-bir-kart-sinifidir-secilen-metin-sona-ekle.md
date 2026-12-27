---
title: Prompt şablonları bir kart sınıfıdır, seçilen metin sona eklenir
status: active
created: 2026-12-27
meeting: MTG-011
---

**Karar:** prompt şablonları `docs/prompts` altında isteğe bağlı bir kart sınıfıdır.

- Alanlar: başlık ve `for` (hangi kart sınıfları ya da toplantı; boşsa hepsi). Gövde, eklenecek metindir.
- Oturum, karttan başlatma ve toplantı formlarında seçilir; yalnız ilgili şablonlar listelenir. Sınıf ya da şablon yoksa seçim görünmez.
- Seçilen metin yazılanın sonuna eklenir, hiçbir şey silinmez.
- Değişken, ayrı yönetim ekranı ve otomatik başlatılan oturumlarda şablon yok.

**Varsayım:** "global" proje geneli diye okundu, projeler arası değil.

**Neden:** form, doğrulama, arama ve git hazır gelir. İnsan kararı istenmedi: sınıf isteğe bağlı, geri alması ucuz.

**Oylama ve itirazlar:** 4-0.

**Etkilediği işler:** [[STORY-021]], [[JOB-170]], [[JOB-171]].
