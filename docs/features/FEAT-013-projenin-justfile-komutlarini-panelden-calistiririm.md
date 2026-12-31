---
title: Projenin justfile komutlarını panelden çalıştırırım
status: done
created: 2026-12-24
plan: PLAN-018
---

**Neden:** kurma, çalıştırma, test gibi komutlar her projede farklı ve panelde görünmüyor. justfile bunları dilden bağımsız tek yerde toplar; panel de oradan okur. Fikir: [[IDEA-008]], karar: [[HD-015]] (insan, 2026-12-24). Tasarım: [[SPEC-006]].

**Kapsam**

- Sidebar'da "Komutlar" sayfası: tarif adı, açıklaması, "Çalıştır".
- Parametreli tarif modalda parametrelerini sorar.
- Çıktı canlı akar, komut durdurulabilir.
- justfile yoksa sayfa nedenini ve nasıl başlanacağını söyler.

**Kapsam dışı:** worktree'de çalıştırma, justfile'ı panelin yazması, `just`'ı panelin kurması, zamanlanmış ya da otomatik çalıştırma, terminal gibi girdi yazma.

**Kapandı (2026-12-31):** bağlı hikâye yok; [[SPEC-006]]'nın 8 kabul ölçütü QA'da geçti: 1 ve 8 [[JOB-101]]; 2, 5, 6 [[JOB-102]]; 3, 4, 7 [[JOB-103]].
