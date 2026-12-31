---
title: git sekmesinde badge olarak değişmiş dosya sayısını görmek istiyorum
status: done
created: 2026-12-23
---

git sekmesinde badge olarak değişmiş dosya sayısını görülmeli. bu sayede kullanıcı birşeylerin değiştiğini görüp değişiklikleri commitlemeyi ve pushlamayı hatırlayabilir.

## Kabul ölçütleri

[[JOB-139]]'dan alındı; hikâyede ölçüt yazılı değildi.

- [x] Rozetteki sayı Git sayfasındaki değişiklik sayısıyla aynı. _Kanıt: [[JOB-139]] QA; `test/git-status-count.test.ts`._
- [x] Rozet her sayfada görünür; dosya değişince ya da commit atılınca yenilemeden güncellenir. _Kanıt: [[JOB-139]] QA._
- [x] Değişiklik yokken ve git deposu olmayan projede rozet yok. _Kanıt: [[JOB-139]] QA; o turdaki log taşması [[JOB-163]] QA'da giderildi._
- [x] Dar ekranda, açık ve koyu temada satır bozulmaz. _Kanıt: [[JOB-139]] QA (390 px)._
