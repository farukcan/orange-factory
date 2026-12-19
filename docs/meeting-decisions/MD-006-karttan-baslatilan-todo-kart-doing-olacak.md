---
title: Karttan başlatılan todo kart doing olacak
status: superseded
created: 2026-12-16
meeting: MTG-002
---

**Karar:** Karttan oturum başlatılınca kart `doing` olur, şu koşullarla:

- Yalnız JOB ve STORY: `doing` sadece bu iki sınıfın şemasında var, buton da yalnız bunlarda çıkar.
- Yalnız kart `todo` ise ve oturum başarıyla başladıysa.
- `StartDialog`'da görünür, varsayılanı işaretli bir "Kartı `doing` yap" kutusu olur.

**Gerekçe:** Butona insan basıyor, yani otomatik bir bağ değil. Geri alması tek tık; ayrı bir onay adımı gereksiz.

**İtirazlar:** designer önce ayrı onaylı adım istedi, son turda koşullarla kabul etti; kutu yerine tek satırlık not yeter diyor.

**Etkilediği işler:** [[MD-004]] madde 2, `StartDialog`, kart güncelleme API'si (mevcut).

**Güncel:** Bu karar [[MD-015]] ile genelleştirildi: geçiş artık sınıfın `work.start` haritasından gelir ("yalnız JOB ve STORY" ve "kart `todo` ise" sınırları kalkar; harita yoksa kart değişmez). `StartDialog`'daki işaretli kutu ve "başarıyla başladıysa" koşulu aynen korunur.
