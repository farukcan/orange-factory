---
title: Kayıt sırasında yalnız son denetim, yedek ve yazma path başına sıraya girer
status: active
created: 2026-12-31
session: ef4bc0c0-16ea-48b3-9b57-fa973e4042f5
agent: developer
---

[[JOB-197]] için. `server/files/save.ts` `guardedSave`: ikinci sürüm denetimi → yedek → yazma, dosyanın gerçek path'ine göre sıraya girer (bellekte promise kuyruğu).

**Gerekçe:** `prepare` (görsel çıkarma) sıranın dışında; büyük görselli kayıt aynı dosyanın küçük kaydını saniyelerce bekletmez ve onu çakışmaya düşürmez ([[JOB-190]] davranışı korunur). Yedek id biçimi aynı; ad alınmışsa `backupFile` sonraki boş milisaniyeyi alır (içeriği değiştirmeyen kayıt sürümü değiştirmediğinden sıra tek başına yetmiyor).

**Sınır:** sıra yalnız panel kayıtlarını kapsar; silme, git discard ve katalog yazmaları `backupFile`'ı sıra dışında çağırır.

**Geri alma:** `inTurn` çağrısını kaldırmak.
