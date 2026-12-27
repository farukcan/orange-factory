---
title: "Akışta QA'dan sonrası: otomatik merge ve otomatik geri gönderme"
status: accepted
created: 2026-12-23
---

Akış özelliğinin ([[FEAT-010]], [[SPEC-004]]) QA'dan sonraki davranışı. "Bugün" kısımları koddan okundu, çalıştırılıp denenmedi.
"Düşünülecek" kısımları karar değil, insanın üzerinde düşüneceği notlar (2026-12-23).

```mermaid
flowchart LR
  start["Başlat (insan)"] --> doing["doing<br/>developer"]
  doing -- "tur hatasız biter" --> review["review<br/>qa, auto ise kendiliğinden"]
  review -- "Geri gönder (insan)" --> doing
  review -- "Merge (insan)" --> done
```

## 1. QA onay verirse kim merge eder?

**Bugün:** insan, İncele ekranından. Merge hiçbir zaman otomatik değil ([[SPEC-004]]). Panelde "QA onayladı" diye bir durum yok:
sonuç QA'nın oturumunda yazar, kart `review`'da bekler.

`by_agent: {review: done}` kullanılmamalı: kart `done` görünür ama kod `main`'e girmemiş olur.

**Düşünülecek:** otomatik merge istenir mi? Yeni özellik olur ve şunları ister: QA'nın yapılandırılmış onayı, geçen testler, conflict'te
durma, hangi sınıflarda açık olacağı. Öneri: önce birkaç JOB'da QA'nın kararı insanınkiyle ne kadar örtüşüyor, ona bakmak.

## 2. QA sorun bulursa ne olur?

**Bugün:** kart `review`'da kalır. QA, tanımına göre (`.claude/agents/qa.md`) sorunu yeni JOB olarak açar. İnsan Geri gönder ile notunu
yazar; `doing`'e agent bağlıysa not varsayılan olarak ona gider. O bitirince QA yine kendiliğinden başlayabilir, çünkü insan araya
girince zincir sıfırlanır.

QA kartı kendisi `doing` yapsa da developer başlamaz: her aşama zincirde bir kez çalışır ([[HD-007]]). Üstelik tur sonunda panel kartı
`work.review` ile yeniden `review`'a çeker.

**Zayıf noktalar:** otomatik başlayan QA'nın prompt'u yalnız "karttaki işi yap" diyor, "incele" demiyor. Küçük kusur için ayrı JOB açılıyor,
oysa aynı worktree'de düzeltilmesi daha doğru.

**Düşünülecek:**
- Kod gerektirmeyen adım, `qa.md`'ye üç kural: işi yeniden yapma, diff'i ve kabul ölçütlerini denetle; kartın sonuna "QA: geçti" ya da
  "QA: kaldı" ve tekrar adımlarıyla sorun listesini yaz, statüye dokunma; yalnız kapsam dışı sorun için yeni JOB aç.
- Yeni özellik: QA'nın bulduğunu insansız developer'a göndermek. Tur sınırı ve yapılandırılmış QA sonucu ister.

## Toplantı sonucu ([[MTG-007]])

`qa.md`'nin üç kuralı şimdi yapılıyor: [[JOB-097]]. Otomatik merge ve otomatik geri gönderme ertelendi ([[MD-030]]); fikir bu kısım için `new` kalıyor.

## Toplantı sonucu ([[MTG-011]])

QA sonucu alana yazılır ve merge'den önce uyarır ([[MD-042]], [[JOB-164]]). Otomatik geri gönderme en çok 1 kez ([[HD-022]], [[JOB-165]]). Otomatik merge yapılmaz.
