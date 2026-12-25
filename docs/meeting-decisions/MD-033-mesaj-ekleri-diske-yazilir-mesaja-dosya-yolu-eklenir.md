---
title: Mesaj ekleri diske yazılır, mesaja dosya yolu eklenir
status: active
created: 2026-12-24
meeting: MTG-008
---

**Karar:** mesaja eklenen görsel ya da dosya diske yazılır, mesajın sonuna yolu eklenir. Görsel ve dosya aynı yoldan gider.

- **Yer:** `.orange-factory/cache/attachments/`. Klasör git'e girmez.
- **Sınır:** dosya başı 10 MB, mesaj başı 5 dosya. Dosya adını sunucu temizler.
- **Temizlik:** 30 günden eski ekler silinir; kuyrukta bekleyen mesajın eki silinmez.
- **Sıra:** önce kısa deneme ([[JOB-118]]), sonra oturum mesajı ([[JOB-119]]), sonra Başlat dialog'ları ([[JOB-120]]).
- Deneme agent'ın görseli bu yolla açamadığını gösterirse, yalnız görsel için stream-json görsel bloğu eklenir ve bu karar güncellenir.

**Neden:** terminal oturumunun kuyruğu yalnız metin taşıyor; dosya yolu hem orada hem panel oturumunda çalışır. Görsel bloğu yalnız panel oturumunda çalışırdı.

**İtirazlar**
- Yer (4-1): designer `~/.orange-factory/attachments/` istedi, projeyi hiç kirletmesin diye.
- 5 dosya (4-1): designer 10 istedi.
- 30 gün (3-2): developer ve product-manager silmeye karşı; sürdürülen eski oturumda ek kaybolabilir. Bu sınır kabul edildi.

**Etkilediği işler:** [[JOB-118]], [[JOB-119]], [[JOB-120]]. Fikir: [[IDEA-015]].
