---
title: M13 · Unutulmayan iş, karttan daha kısa yol, medya görüntüleyici
status: planned
created: 2026-12-24
---

Toplantı: [[MTG-007]]. Kararlar: [[MD-027]], [[MD-029]], [[MD-030]], [[HD-014]].

Yapılış sırası:

1. [[JOB-095]]: worktree'si açık kalan `done` kart işaretlenir ([[STORY-010]], [[IDEA-011]]).
2. [[JOB-096]]: Başlat dialog'u worktree'ye gelmeyecek dosyaları listeler ([[IDEA-006]]).
3. [[JOB-097]]: `qa` agent'ına inceleme kuralları ([[IDEA-007]]'nin kod gerektirmeyen kısmı).
4. [[JOB-098]]: kartı "otomatik" aşamaya taşırken Taşı ve çalıştır modalı ([[STORY-011]], [[IDEA-009]]).
5. [[JOB-099]]: görsel modalına zoom, kaydırma, gezinme ([[STORY-012]], [[IDEA-012]]).
6. [[JOB-100]]: "Agent'a yazdır" ([[STORY-013]], [[IDEA-010]]).

İşler birbirine bağlı değil; sıra önem sırasıdır. Yalnız [[JOB-095]] ve [[JOB-098]] aynı dosyaya dokunur (`Kanban.tsx`), aynı anda yapılmasın.

**Planda yok:** justfile ([[FEAT-013]], [[PLAN-018]]), modalsız başlatma ([[HD-014]]), otomatik merge ve otomatik geri gönderme ([[IDEA-007]]).

**Başlamadan önce:** aynı anda tek plan `active` olabilir; [[PLAN-015]] kapanmalı, [[PLAN-016]] bitmeli. M12'nin veri kaybı işleri ([[JOB-082]], [[JOB-090]], [[JOB-091]]) bunlardan önce gelir.

**Bitti tanımı:** dört hikâyenin kabul ölçütleri tarayıcıda denenmiş; typecheck, test, build ve `validate docs` temiz; `docs/spec.md` güncel.
