---
title: "Yayın öncesi borç paketini kapat: §9 M10, KNW kartları, auto iz satırı,
  role=alert (MD-021)"
status: done
created: 2026-12-21
---

[[MD-021]] paketi ve [[MD-022]]'nin IDEA bağlantıları.

- `docs/spec.md` §9: M10 satırı.
- `docs/knowledge/`: [[KNW-001]] Ürün, [[KNW-002]] Hedef kitle (hedef kitle sorusu **açık** yazıldı, uydurulmadı), [[KNW-003]] Stack ve ilkeler.
- Agent'ı bulunamayan `auto` aşama (ve başlatmanın her başarısızlığı) kartın sonuna `- panel: auto-start: …` satırı yazar
  (`server/cards/work.ts` `noted`, `noteOnCard`; `server/work/auto-start.ts`). `moved` aynı satır yazımını paylaşır.
  [[SPEC-004]] "Sapmalar" güncellendi. Akış sayfası eksik agent'ı zaten işaretliyordu (`flowMissingAgent`).
- `ErrorLine` `role="alert"`; ham `error-line` kullanan `SessionFields`'ın agent-listesi hatası `ErrorLine`'a çevrildi. `StartMeeting`'in aynı hatayı gösteren
  satırı eski kaldı (aynı hata `SessionFields`'tan zaten duyurulur, çift `alert` olmasın). Mermaid ve frontmatter durum satırlarına dokunulmadı. Aynı anda birden çok `ErrorLine` gösteren ekran var mı bakılmadı.
- IDEA-001, 002, 004, 005 kendilerini yapan JOB'a bağlandı. Statüleri değişmedi ([[MD-022]]).
- JOB-060'taki "185/188" notu: sandbox'lı oturumdan; sandbox'sız 188/188.
- JOB-060 madde 3 elle denendi ([[JOB-060]]).

**Doğrulama:** `test/auto-start.test.ts` (eksik agent kartta iz bırakır, başlatma yok), `test/card-work.test.ts` (`noted`).

