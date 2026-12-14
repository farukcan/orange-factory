---
title: npm'e geçilirse kart komutunda sürüm nasıl pin'lensin?
status: decided
created: 2026-12-14
priority: normal
session: 75b20848-6770-4754-b633-8759ad76b738
meeting: MTG-001
options:
  - title: "Exact pin (`@0.1.0`), sürümü güncelleme akışı yükseltir"
    pros: ["CLI ile panel aynı sürümde kalır", "Sorusuz çalışan kod bilinen sürüm"]
    cons: ["Her release'te template ve allow rule güncellemesi gerekir"]
  - title: "Major range (`@0`)"
    pros: ["Release'lerde template güncellemesi gerekmez"]
    cons: ["0.x'te minor sürüm de kırıcı olabilir", "Yeni sürüm sorusuz çalışır"]
  - title: "Pin yok (latest)"
    pros: ["En basit komut"]
    cons: ["Her yeni sürüm kurulu tüm projelerde sorusuz çalışır"]
recommended: 1
decision: Exact pin (`@0.1.0`), sürümü güncelleme akışı yükseltir
decided_at: 2026-12-14T18:57:57.884Z
---

**Bağlam:** [[HD-001]] npm yayını çıkarsa geçerli. Kart açan komut allow rule ile izin sorulmadan çalışıyor.

**Görüşler:** architect ve product-manager exact pin; developer `@0` (exact pin her release'te güncelleme gürültüsü yaratır).

**Bekleyen:** Yayın spec'i ve [[MD-002]] kapsamındaki geçiş.
