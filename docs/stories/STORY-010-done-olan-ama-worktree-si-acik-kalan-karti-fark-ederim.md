---
title: Done olan ama worktree'si açık kalan kartı fark ederim
status: done
created: 2026-12-24
feature: FEAT-010
---

Panel kullanıcısı olarak, bitti görünen ama worktree'si kapanmamış kartı kanban'da görmek istiyorum; merge etmeyi unutup işi kaybetmek istemiyorum.

Kurallar: [[MD-027]]. İş: [[JOB-095]]. Fikir: [[IDEA-011]].

## Kabul ölçütleri

- [x] Kart merge'ün hedef aşamasında ve worktree'si açıksa kanban kartında "Worktree hâlâ açık" rozeti görünür (ikon ve metin).
- [x] Kart sayfası "Worktree hâlâ açık: merge et ya da at" der ve İncele'ye götürür.
- [x] İşaret, kart kanban'dan, formdan ya da agent'ın dosyaya yazmasıyla `done` olduğunda da çıkar.
- [x] Merge ya da discard bitince işaret kendiliğinden kaybolur.
- [x] Statüleri farklı adlandırılmış bir akışta da çalışır; `work.merge` yoksa işaret hiç çıkmaz.

## Kapsam dışı

`done`'a taşımayı engellemek ya da onay istemek, otomatik merge, otomatik temizlik, boş worktree'yi ayırmak.
