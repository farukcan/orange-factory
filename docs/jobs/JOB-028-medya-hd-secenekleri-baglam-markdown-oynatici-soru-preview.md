---
title: "Medya: HD seçenekleri, bağlam, markdown oynatıcı, soru preview"
status: done
created: 2026-12-14
plan: PLAN-006
---

## Yapılanlar

- `shared/files.ts`: `kindByName` (uzantıdan görsel / video / ses) sunucu ve panel ortak.
- `MediaView` / `MediaGallery`: markdown'da `![](…)` video ve ses oynatıcı olur; HD seçeneğinin `media`'sı galeri.
- `DecisionContext`: Kararlar ve Genel bakış formunda "Bağlam" açılır, kart gövdesi önizlenir.
- `QuestionsForm`: AskUserQuestion seçeneğinin `preview`'u seçeneğin altında.
- `/files`: hono'nun tanımadığı wav / ogg / flac / m4a / mov / m4v doğru content-type ile gider (yoksa `nosniff` ile
  oynamaz).
- Şablonlar: HD `schema.yaml` (`options[].media`), `index.md`, `of-decide`, `of-meeting`. Bu repo panelden güncellendi.

## Doğrulama

- `test/media.test.ts` (kindByName), `test/app.test.ts` (wav content-type): 67/67.
- Tarayıcıda: geçici HD'de 3 medyalı galeri, Bağlam'da video + ses + görsel, canlı AskUserQuestion'da görsel ve kod
  preview; cevap Claude'a ulaştı (`GOT: A`).
