---
title: M12 · Sidebar'dan oluşturma, şemaya özgü kart formu, görsel markdown editörü
status: done
created: 2026-12-23
---

Üç hikâye: [[STORY-006]], [[STORY-007]], [[STORY-008]]. Kararlar [[MTG-006]] toplantısından: [[MD-023]], [[MD-024]], [[MD-025]], [[MD-026]].

Yapılış sırası:

1. [[JOB-068]]: kart formunda HD `options`'ı bozan hata. Bugün de var, hiçbir şeyi beklemez.
2. [[JOB-069]]: sidebar'daki `+` butonları ([[STORY-006]]).
3. [[JOB-070]], sonra [[JOB-071]]: şemaya özgü oluşturma formu ([[STORY-007]]).
4. [[JOB-072]]: Milkdown Crepe spike'ı ([[STORY-008]]). Geçti. Yazım biçimi kararı [[HD-012]].
5. [[SPEC-005]] onayı, sonra [[JOB-077]]; ardından [[JOB-078]], [[JOB-080]], [[JOB-081]] ve [[JOB-079]]: editörün yapımı.

```mermaid
flowchart LR
  j68[JOB-068 hata] --> j71
  j69["JOB-069 + butonları"]
  j70[JOB-070 server] --> j71[JOB-071 form]
  j72[JOB-072 spike] --> ed[Editör JOB'ları]
  j71 -- "ortak gövde bileşeni" --> ed
```

Plan `planned`: aynı anda tek plan `active` olabilir, [[PLAN-015]] hâlâ `active`. Başlamadan önce o kapatılmalı.

**Bitti tanımı:** üç hikâyenin kabul ölçütleri tarayıcıda denenmiş; typecheck, test, build ve `validate docs` temiz; `docs/spec.md` güncel.
Spike geçmezse 006 ve 007 yine yayınlanır, 008 ayrılır.

**Kapanış (2026-12-31, [[MD-049]]):** bağlı işlerin hepsi `done`. [[STORY-016]] plana bağlı değil; açık kalan hatası [[JOB-190]].
