---
title: Biten plan, özellik ve hikâyelerin statüsünü kanıta bakarak güncelle
status: doing
created: 2026-12-27
---

Karar: [[MD-049]]. Toplantı: [[MTG-012]].

**Yapılacak**
- [[PLAN-015]]–[[PLAN-019]]: bağlı işlerinin hepsi `done`; planları `done` yap. Sıradaki etkin planı seç (aynı anda tek `active`).
- [[STORY-009]], [[STORY-013]], [[STORY-016]], [[STORY-017]], [[STORY-020]]: ölçütleri işlerin QA kaydıyla karşılaştır; kanıtı olanı kapat, olmayanı dene.
- [[STORY-017]]: "bütün kısayollar" ölçütü sağlanmıyor ([[JOB-155]] notu); ölçütü daralt ya da eksik için iş aç.
- [[FEAT-011]]–[[FEAT-014]]: bağlı hikâyeleri ve ölçütleri tamamsa kapat.

**Kabul**
- [ ] Kapanan her hikâyenin ölçütleri kanıtıyla işaretli.
- [ ] Açık kalan her kartta nedeni yazıyor.

**Doğrulama:** `node bin/orange-factory.js validate docs`.

- panel: todo → doing · kanban · 2026-12-31 13:29
