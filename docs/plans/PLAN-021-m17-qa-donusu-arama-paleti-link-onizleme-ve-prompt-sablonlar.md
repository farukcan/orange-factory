---
title: M17 · QA dönüşü, arama paleti, link önizleme ve prompt şablonları
status: active
created: 2026-12-27
---

Toplantı: [[MTG-011]]. Kararlar: [[MD-042]], [[MD-043]], [[MD-044]], [[MD-045]], [[MD-046]]. İnsan kararı: [[HD-022]].

Yapılış sırası:

1. [[JOB-163]] merge edilmiş QA hataları.
2. [[JOB-164]] QA sonucu ve merge uyarısı ([[STORY-018]]).
3. [[JOB-165]] otomatik geri gönderme, en çok 1 kez ([[HD-022]]); [[JOB-164]]'ten sonra.
4. [[JOB-166]], [[JOB-167]] palet ([[STORY-019]]).
5. [[JOB-168]], [[JOB-169]] link önizleme ([[STORY-020]]).
6. [[JOB-170]], [[JOB-171]] prompt şablonları ([[STORY-021]]).
7. [[JOB-172]] okunur alan adları.

```mermaid
flowchart LR
  fix["JOB-163 QA hataları"] --> pal["JOB-166 palet"] --> pal2["JOB-167 içerik"]
  qa["JOB-164 QA sonucu"] --> back["JOB-165 otomatik dönüş"]
  card["JOB-168 kart önizleme"] --> md["JOB-169 .md önizleme"]
  cls["JOB-170 şablon sınıfı"] --> pick["JOB-171 formda seçim"]
  label["JOB-172 okunur ad"]
```

**Çakışma:** oklarla bağlı işler sırayla yapılır. Hepsi `web/src/i18n`'e dokunabilir. [[PLAN-020]] bitmedi: [[JOB-172]] ile [[JOB-147]] tabloda çakışır, [[JOB-147]] önce yapılsın.

**Kapsam dışı:** otomatik merge, kanal desteği ([[FEAT-015]], ayrı yürür), şema etiketi.

**Bitti tanımı:** hikâyelerin ölçütleri denenmiş; typecheck, test, build ve `validate docs` temiz; `docs/spec.md` güncel.

**Etkin plan (2026-12-31):** bitmemiş tek plan. Kalan işleri ([[JOB-165]], [[JOB-166]], [[JOB-167]], [[JOB-170]], [[JOB-171]], [[JOB-172]]) `blocked`: [[HD-026]] gereği [[JOB-179]] geçince açılır.
