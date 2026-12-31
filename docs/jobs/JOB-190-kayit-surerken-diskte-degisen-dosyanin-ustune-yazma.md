---
title: Kayıt sürerken diskte değişen dosyanın üstüne yazma
status: done
created: 2026-12-31
story: STORY-016
qa: passed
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

- panel: todo → doing · kanban · 2026-12-31 19:44

## Sonuç

`guardedSave` sürümü `prepare`'den sonra bir kez daha denetliyor (commit `9c4b6e7`); geç çakışma da 409 döner, markdown değişmez. Görseller `assets/`'te kalır ([[AD-051]]).

- Test `test/images.test.ts`: düzeltmeden önce 200 dönüyordu, sonra geçiyor. `typecheck` temiz.
- Tam koşu: 3 bilinen sandbox hatası (EMFILE / CLI); 4 timeout veren test, dosyaları tek başına koşunca geçti.
- Kalan pencere: yedek alınırken (ms) gelen yazma hâlâ ezilir.
- [[FEAT-012]] kapatılmadı: düzeltme henüz `main`'de değil.

## QA

QA: geçti

[[STORY-016]] beşinci ölçüt, commit `9c4b6e7`:

- Test düzeltme olmadan kalıyor (`200 != 409`), düzeltmeyle 10/10 geçti.
- Kayıt sürerken dosya silinirse 404 (dosya yeniden yaratılmıyor), binary ya da çok büyük olursa 400; aynı içerik yeniden yazılırsa kayıt geçer.
- Aynı sürümden büyük görselli ve küçük iki kayıt: küçüğü 200, büyüğü 409; küçüğün metni kalıyor.
- Editör tarafı koddan okundu (`web/src/files/useFileEditor.ts`): 409'da metin ve görsel buffer'da kalır, `dirty` iken diskten yenilenmez. Tarayıcıda denenmedi.
- `typecheck` temiz. `npm test`: 1556 geçti, 2 bilinen sandbox hatası (EMFILE watch, CLI).
- Kalan ms'lik pencere (yedek alınırken dışarıdan yazma) duruyor; o içerik yedeğe girer.
- Scope dışı, `main`'de de var: aynı anda iki kayıtta `500` → [[JOB-197]].

- panel: review → done · work.merge · 2026-12-31 22:48
