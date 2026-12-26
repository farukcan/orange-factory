---
title: Kart işini terminalden tek komutla başlatırım
status: done
created: 2026-12-24
feature: FEAT-010
---

Panel kullanıcısı olarak, bir kartın işini terminalden ya da script'ten tek komutla başlatmak istiyorum; paneli açıp düğmeye basmak ya da isteği elle yazmak istemiyorum.

Kurallar: [[MD-032]]. İşler: [[JOB-116]], [[JOB-117]], [[JOB-124]]. Fikir: [[IDEA-014]].

## Kabul ölçütleri

- [x] `orange-factory work start JOB-NNN`, açık panelde kartın worktree'sinde oturum başlatır ve session id'yi yazar.
- [x] Agent, model, ilk mesaj ve kartın yeni statüsü, dialog'u hiç değiştirmeden Başlat'a basmakla aynıdır.
- [x] Birden çok Claude hesabı varsa ve `--account` yoksa komut hesapları sayar, oturum açmaz.
- [x] Panel kapalıysa, birden çok panel açıksa ya da panele ulaşılamıyorsa nedeni ayrı ayrı yazar ve exit 1 verir.
- [x] Oturum başladı ama kart taşınamadıysa session id ile birlikte bu hata da yazılır.
- [x] Agent da komutu kullanabilir; onun başlattığı oturum başka iş başlatamaz ve otomatik zincir açmaz ([[HD-017]]).

## Kapsam dışı

Ana klasörde başlatma, toplu başlatma, agent / model / effort / izin modu seçenekleri, panel kapalıyken başlatma.

**Güncelleme:** son ölçütteki "otomatik zincir açmaz" kısmının yerine [[HD-021]] geçti ([[JOB-141]]).
