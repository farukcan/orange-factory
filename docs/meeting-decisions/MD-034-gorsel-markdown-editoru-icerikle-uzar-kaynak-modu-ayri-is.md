---
title: Görsel markdown editörü içerikle uzar, kaynak modu ayrı iş
status: active
created: 2026-12-24
meeting: MTG-008
---

**Karar:** görsel markdown editörü ("Editör" modu) önizleme gibi içerikle uzar, kendi içinde kaymaz.

- Boş belgede en az bugünkü kısa yükseklik (`36vh`) kalır.
- Kaydet ve mod düğmelerinin olduğu çubuk kaydırınca üstte kalır.
- Kaynak modu (Monaco) aynı davranışı ayrı bir işle alır ([[JOB-115]]).
- Kod dosyaları, diff ve yedek geçmişi değişmez.

**Neden:** kutu bugün sabit `70vh` / `36vh`. Görsel editörde bu bir CSS işi. Monaco'nun yüksekliği ise koddan verilmeli ve tam boyda uzun dosya yavaşlayabilir; ikisini birleştirmek asıl düzeltmeyi geciktirirdi.

**İtiraz:** yok (5-0). Tur 1'de designer, product-manager ve qa kaynak modunu da aynı işte istiyordu.

**Etkilediği işler:** [[JOB-114]], [[JOB-115]]. Fikir: [[IDEA-016]].
