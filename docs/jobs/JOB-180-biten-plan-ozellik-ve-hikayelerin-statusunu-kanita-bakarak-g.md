---
title: Biten plan, özellik ve hikâyelerin statüsünü kanıta bakarak güncelle
status: done
qa: passed
created: 2026-12-27
---

Karar: [[MD-049]]. Toplantı: [[MTG-012]].

**Yapılacak**
- [[PLAN-015]]–[[PLAN-019]]: bağlı işlerinin hepsi `done`; planları `done` yap. Sıradaki etkin planı seç (aynı anda tek `active`).
- [[STORY-009]], [[STORY-013]], [[STORY-016]], [[STORY-017]], [[STORY-020]]: ölçütleri işlerin QA kaydıyla karşılaştır; kanıtı olanı kapat, olmayanı dene.
- [[STORY-017]]: "bütün kısayollar" ölçütü sağlanmıyor ([[JOB-155]] notu); ölçütü daralt ya da eksik için iş aç.
- [[FEAT-011]]–[[FEAT-014]]: bağlı hikâyeleri ve ölçütleri tamamsa kapat.

**Kabul**
- [x] Kapanan her hikâyenin ölçütleri kanıtıyla işaretli.
- [x] Açık kalan her kartta nedeni yazıyor.

**Doğrulama:** `node bin/orange-factory.js validate docs`.

- panel: todo → doing · kanban · 2026-12-31 13:29

## Sonuç (2026-12-31)

| Kart | Yeni durum |
|---|---|
| [[PLAN-015]]–[[PLAN-019]] | `done` |
| [[PLAN-020]] | `done` (işte yazmıyordu; bağlı işlerinin hepsi bitmiş, [[MD-049]]) |
| [[PLAN-021]] | `active`; kalan işleri [[HD-026]] yüzünden `blocked` |
| [[STORY-009]], [[STORY-013]], [[STORY-017]], [[STORY-020]] | `done` |
| [[STORY-016]] | `doing`: beşinci ölçüt sağlanmıyor, [[JOB-190]] açıldı |
| [[FEAT-011]], [[FEAT-013]], [[FEAT-014]] | `done` |
| [[FEAT-012]] | `building`: [[STORY-016]] açık |

- [[STORY-017]] ölçütü daraltıldı: [[AD-045]]. [[STORY-009]]'a ölçütler [[JOB-139]]'dan yazıldı.
- Kanıt işlerin QA kayıtları ([[MD-049]]). Ayrıca ilgili 13 test dosyası (94 test) ve typecheck geçti; `validate docs` temiz.
- Tarayıcı denemesi yapılmadı. Gerçek pano / Finder, ekran okuyucu ve gerçek Türkçe Q klavye denenmedi; ilgili ölçütlerin kanıt notunda yazıyor.
- Kod değişikliği yok, `of/JOB-180` dalında merge edilecek bir şey yok.

## QA (2026-12-31)

QA: geçti

İki kabul maddesi de sağlanıyor. `of/JOB-180` dalında commit ya da değişiklik yok; denetlenen, ana klasördeki commit'siz kart değişiklikleri.

- [[PLAN-015]]–[[PLAN-020]]: adıyla bağlanan işlerin hepsi `done`; tek `active` plan [[PLAN-021]].
- [[STORY-009]], [[STORY-013]], [[STORY-017]], [[STORY-020]]: kanıt notları iş kartlarının QA kayıtlarıyla karşılaştırıldı. "Kaldı" iken merge edilen [[JOB-100]], [[JOB-139]], [[JOB-155]] hataları [[JOB-163]] QA'da giderilmiş.
- [[FEAT-011]], [[FEAT-014]]: bağlı hikâyeler `done`. [[FEAT-013]]: [[SPEC-006]]'nın 8 ölçütü [[JOB-101]]–[[JOB-103]] QA'da geçmiş.
- Açık kalan [[STORY-016]], [[FEAT-012]], [[PLAN-021]] nedenini yazıyor. [[JOB-190]]'daki hata `server/files/save.ts` `guardedSave` kodundan doğrulandı (yeniden üretilmedi).
- 5 test dosyası (images, editor-images, single-key, git-status-count, git-without): birlikte koşuda 31/32; `images.test.ts` "leaves everything else byte for byte" 30 sn zaman aşımına düştü, dosya tek başına 6/6. `validate docs`: 419 kart, 0 hata.

Küçük notlar (kaldı nedeni değil):

- [[STORY-016]]'nın son ölçütü (ekran okuyucu duyurusu) QA kaydına ya da denemeye değil, koda dayanıyor; [[MD-049]] bunu kanıt saymıyor. Hikâye zaten açık, [[JOB-190]] kapatırken bakılabilir.
- [[PLAN-016]], [[PLAN-017]] ve [[PLAN-021]] gövdelerinde eski sıralama cümleleri duruyor ("[[PLAN-015]] hâlâ `active`", "[[PLAN-020]] bitmedi").

**Denenmedi:** tarayıcı, gerçek pano / Finder, ekran okuyucu, gerçek Türkçe Q klavye.

- panel: review → done · work.merge · 2026-12-31 19:38
