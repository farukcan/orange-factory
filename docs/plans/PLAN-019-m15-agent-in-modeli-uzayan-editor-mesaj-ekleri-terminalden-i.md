---
status: planned
created: 2026-12-24
title: "M15 · Agent'ın modeli, uzayan editör, terminalden iş başlatma, mesaj ekleri"
---

Toplantı: [[MTG-008]]. Kararlar: [[MD-031]], [[MD-032]], [[MD-033]], [[MD-034]].

Yapılış sırası:

1. [[JOB-113]]: agent'ın modeli dialog'da ve otomatik akışta uygulanır ([[IDEA-013]]).
2. [[JOB-114]]: görsel editör içerikle uzar ([[IDEA-016]]).
3. [[JOB-115]]: kaynak modu da uzar.
4. [[JOB-116]]: `work start` komutu ([[STORY-014]], [[IDEA-014]]).
5. [[JOB-117]]: agent'ların `work start` kullanması ([[HD-017]]). Ardından [[JOB-124]]: ilk mesaj panelin dilinde ([[HD-019]]).
6. [[JOB-118]] → [[JOB-119]] → [[JOB-120]]: mesaj ekleri ([[STORY-015]], [[IDEA-015]]).

```mermaid
flowchart LR
  j113["JOB-113 model"] --> j116["JOB-116 work start"] --> j117["JOB-117 agent çağrısı"]
  j114["JOB-114 görsel editör"] --> j115["JOB-115 kaynak modu"]
  j118["JOB-118 deneme"] --> j119["JOB-119 oturum mesajı"] --> j120["JOB-120 dialog'lar"]
```

**Çakışma:**
- [[JOB-113]], [[JOB-098]] bitince başlasın: ikisi de Başlat dialog'unun alanlarına dokunabilir.
- [[JOB-114]], [[JOB-104]] bitince başlasın: ikisi de görsel editörün çevresinde.
- [[JOB-113]] ve [[JOB-120]] aynı dialog'lara dokunur, aynı anda yapılmasın.

**Başlamadan önce:** aynı anda tek plan `active` olabilir; bu plan [[PLAN-017]]'den sonra gelir. [[PLAN-018]] ile bağımlılığı yok; hangisinin önce yapılacağı insanın seçimi, toplantının önerisi bu plan. Dosya ya da sayı bozan [[JOB-108]], [[JOB-109]], [[JOB-111]] ikisinden de önce gelmeli.

**Bitti tanımı:** iki hikâyenin ve işlerin kabul ölçütleri denenmiş; typecheck, test, build ve `validate docs` temiz; `docs/spec.md` güncel.
