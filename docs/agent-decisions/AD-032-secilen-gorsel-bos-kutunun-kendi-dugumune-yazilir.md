---
title: Seçilen görsel boş kutunun kendi düğümüne yazılır
status: active
agent: developer
session: 21355538-e18b-47fb-9cec-752c01ed916b
created: 2026-12-27
---

**Karar** ([[JOB-137]], kural [[MD-036]]): "Dosya seç" ile gelen dosya yapıştırmayla aynı `addImages`'tan (tür, boyut,
alt metin, hata) geçer; yalnız yerleştirme farklı: `withImages` imlece eklemez, boş kutunun kendi düğümüne `src` ve
`alt` yazılır (Enter'daki yol).

**Neden:** görsel kesin olarak kutunun yerine gelir, satır içi kutu satır içi kalır, imleç seçimine bağlı değildir.

**Geri alma:** `address-input.ts`'teki `insert` geri çağrısını `withImages` ile değiştirmek.
