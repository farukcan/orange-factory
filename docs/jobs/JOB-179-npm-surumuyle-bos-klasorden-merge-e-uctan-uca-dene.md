---
title: npm sürümüyle boş klasörden merge'e uçtan uca dene
status: blocked
created: 2026-12-27
---

Karar: [[MD-047]], [[MD-048]]. Toplantı: [[MTG-012]]. Önce [[JOB-178]] bitmiş ve npm'de yayınlanmış olmalı.

**Yapılacak:** boş bir klasörde, sandbox'sız, npm'deki sürümle sırayla:

```mermaid
flowchart LR
  a[npx orange-factory] --> b[Init ve mülakat] --> c[İnsan kararı] --> d[Toplantı] --> e[Kart] --> f[Başlat] --> g[İncele] --> h[Merge]
```

**Kabul**
- [ ] Bütün adımlar elle dosya düzeltmeden bitti.
- [ ] Sürüm, toplam süre ve takılınan yerler bu karta yazıldı.
- [ ] Engelleyen her hata için iş açıldı; düzelince takılan adım yeniden denendi.
- [ ] [[JOB-145]]'teki Gönder düğmesinin akışı durdurup durdurmadığı yazıldı.
- [ ] Deneme geçince [[HD-026]] ile bekleyen işler `todo` yapıldı: [[JOB-165]], [[JOB-166]], [[JOB-167]], [[JOB-170]], [[JOB-171]], [[JOB-175]], [[JOB-176]].

**Doğrulama:** denemenin kaydı bu kartta. Geçerse sırada [[JOB-181]] var.

**Bekliyor:** [[JOB-178]] bitip npm'de yayınlanmalı. Yayınlanınca `todo` olur.
