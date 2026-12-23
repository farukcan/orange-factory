---
title: Görsel editör CrepeBuilder ve preserveSource ile kurulur
status: active
created: 2026-12-23
session: c53a96bd-e917-472a-b523-28a67a6840c0
agent: developer
---

**Karar:** Crepe'in hazır `Crepe` sınıfı yerine aynı paketteki `CrepeBuilder` kullanılır, özellikler tek tek eklenir; `preserveSource` açık olur. `@milkdown/kit`'e geçilmez.

**Gerekçe** (ölçümler [[JOB-072]]):
- `preserveSource` ile 186 gövdenin 186'sı dokunulmadan bayt bayt aynı; kapalıyken 162'si.
- `Crepe` sınıfı kapalı LaTeX, AI ve MDX kodunu da getiriyor: chunk 535 KB gzip, `CrepeBuilder` ile 329 KB.
- Crepe'in eksikleri (menünün rolleri, kırpılma) kendi ayarlarıyla kapanıyor.

**Geri alma:** yalnız editör bileşeninin kurulum satırları değişir; dosya biçimine etkisi yok.
