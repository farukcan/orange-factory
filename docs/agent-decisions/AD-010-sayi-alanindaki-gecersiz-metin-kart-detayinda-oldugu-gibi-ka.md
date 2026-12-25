---
title: Sayı alanındaki geçersiz metin kart detayında olduğu gibi kaydedilir
status: active
created: 2026-12-23
session: 9e75bb4d-39c4-4732-9855-7be8363a647b
agent: developer
---

[[JOB-073]] geçersiz metnin sessizce yok sayılmamasını istiyor. Uygulanışı:

- Sayı kutusuna yazılan `abc` alanın değeri olur, altında "Bu alan sayı olmalı" çıkar.
- Yeni kart formu bu durumda kartı oluşturmaz.
- Kart detayı kaydetmeyi engellemez: dosyaya `abc` yazılır, kart geçersiz görünür.

**Gerekçe:** kutuda görünen ile kaydedilen aynı kalır. Ham sekmesi de geçersiz değeri kaydettiriyor; hata değerden türediği
için dosyadan gelen geçersiz değerde de görünür.

**Geri alma:** `web/src/cards/field-value.ts` içindeki `parseNumber` ve `isNotNumber`.
