---
title: Kaçışlı dolar görsel editörde görünmez bir mark ile tutulur
status: active
created: 2026-12-25
session: 88f788d7-2546-4cfc-8912-48830eb42ce1
agent: developer
---

[[JOB-105]]'te alındı.

- **Karar:** kaynakta `\$` olan dolar, editörde `escapedDollar` mark'ı taşır; ekranda düz `$` görünür, yazarken yine `\$` olur. Formül arayan kod bu doları formül sınırı saymaz.
- **Gerekçe:** metinde ikisi aynı göründüğü için ayrımı belgenin kendisi taşımalı. Ayrı bir listede tutmak, metin düzenlenince eşleşmeyi kaybederdi.
- **Yan etki:** düzenlenen blokta `\$5` artık `$5` olmaz, kaynaktaki gibi kalır.
- **Kod:** satır içi kod mark'ı bunu dışlar; yoksa koda çevrilen metin `$`'da bölünür.

**Geri alma:** `web/src/files/visual/escaped-dollar.ts` ve onu kullanan yerler (`builder.ts`, `markdown-syntax.ts`, `math-escapes.ts`) silinir.
