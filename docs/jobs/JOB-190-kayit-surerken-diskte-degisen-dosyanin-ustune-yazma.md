---
title: Kayıt sürerken diskte değişen dosyanın üstüne yazma
status: todo
created: 2026-12-31
story: STORY-016
---

[[JOB-135]] QA'sında bulundu, [[JOB-180]]'de güncel `main`'de yeniden üretildi. Kurallar: [[MD-035]].

## Sorun

`server/files/save.ts` `guardedSave` sürümü yalnız `prepare`'den (görsel çıkarma) önce denetliyor. Büyük görselde bu saniyeler sürüyor.

**Adımlar:** `a.md`'yi 9 MB base64 görselle kaydet; kayıt sürerken dosyaya başka süreçle yaz.

**Olan:** kayıt başarılı döner, dışarıdan yazılan metin gider (yalnız yedekte kalır).
**Olmalı:** 409, markdown değişmez ([[STORY-016]], beşinci ölçüt).

## Yapılacak

`prepare`'den sonra, yazmadan hemen önce sürümü yeniden denetle.

## Doğrulama

`test/images.test.ts`'e test; [[STORY-016]]'nın beşinci ölçütünü işaretle, kartı ve [[FEAT-012]]'yi kapat.
