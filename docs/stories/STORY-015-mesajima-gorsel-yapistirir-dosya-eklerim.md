---
title: Mesajıma görsel yapıştırır, dosya eklerim
status: done
created: 2026-12-24
feature: FEAT-014
---

Panel kullanıcısı olarak, agent'a yazdığım mesaja Claude Code'daki gibi görsel yapıştırmak ve dosya eklemek istiyorum; dosyanın yolunu bulup elle yazmak istemiyorum.

Kurallar: [[MD-033]]. İşler: [[JOB-118]], [[JOB-119]], [[JOB-120]]. Fikir: [[IDEA-015]].

## Kabul ölçütleri

- [x] Panodaki görsel yapıştırılarak, dosya sürüklenerek ya da "Dosya ekle" ile eklenir. Düz metin yapıştırmak bugünkü gibi çalışır.
- [x] Ekler kutunun altında listelenir: görselde küçük önizleme, diğerlerinde ad ve boyut. Her biri kaldırılabilir.
- [x] Yalnız ekle, metinsiz mesaj gönderilebilir. Yükleme sürerken Gönder kapalıdır.
- [x] Agent eki okur: panel oturumunda, terminal oturumunun kuyruğunda ve worktree oturumunda.
- [x] 10 MB'tan büyük dosya, altıncı dosya ve klasör, nedenini söyleyen bir hatayla reddedilir.
- [x] Gönderme ya da yükleme başarısız olursa yazılan metin ve ekler kaybolmaz.
- [x] Kutunun dışına bırakılan dosya sekmeyi değiştirip taslağı silmez.
- [x] Klavyeyle kullanılır; ekleme ve kaldırma ekran okuyucuya duyurulur.
- [x] Aynısı Başlat dialog'larında da çalışır.

## Kapsam dışı

Ekran görüntüsü alma, görsel üstüne çizim, klasör ekleme, karta ek.
