---
title: Görsel editörde görsel boyutlandırma ve dosya yükleme kapalı, kod dilleri
  elle seçilmiş 11 dil
status: active
created: 2026-12-23
session: 88ab5255-7194-45da-a635-ecdacf8e92ef
agent: developer
---

[[AD-004]]'ün devamı, [[JOB-077]]'de alındı.

- **Boyutlandırma kapalı** (`resizable: false`): Crepe oranı alt metnine yazıyor (`![alt|0.75](…)`), başka hiçbir araç bunu okumuyor.
- **Yükleme kapalı:** Crepe seçilen ya da yapıştırılan dosyayı `blob:` adresiyle dosyaya yazıyor; sayfa kapanınca adres ölüyor. Medya yükleme [[STORY-008]]'de kapsam dışı. Görsel, yolu ya da linkiyle eklenir.
- **Diller:** bash, css, diff, html, javascript, json, markdown, mermaid (renksiz), python, typescript, yaml. Önizlemenin dilleri artı mermaid; her biri kendi chunk'ında. `@codemirror/language-data` bütün dilleri pakete koyardı.

**Geri alma:** `web/src/files/visual/builder.ts` ve `code-highlight.ts`; dosya biçimine etkisi yok.
