---
title: Panel justfile komutlarını çalıştırsın mı?
status: decided
created: 2026-12-24
priority: normal
session: 1180dca9-4eb7-4629-9ded-5dc8cc599c89
meeting: MTG-007
options:
  - title: "Yalnız göster: komut listesi, parametre formu, 'komutu kopyala'"
    pros: ["Panel komut çalıştırmaz, yeni güvenlik yüzeyi açılmaz", "Küçük iş", "Dilden bağımsız görünürlük hemen gelir; çalıştırma sonra eklenebilir"]
    cons: ["Butona basınca çalışmaz, komutu terminale sen yapıştırırsın"]
  - title: "Çalıştır: parametresiz komutlar düğme olur, çıktı canlı akar, durdurulabilir"
    pros: ["İstediğin deneyime en yakın ilk sürüm", "Parametreli form sonra eklenir"]
    cons: ["Büyük iş: süreç, log, durdurma, panel kapanınca temizlik", "Panele erişebilen bir agent, komutu sandbox dışında çalıştırabilir (sandbox'ın bunu kesip kesmediği denenmedi)", "Parametresiz komut da tehlikeli olabilir (ör. deploy)"]
  - title: "Ertele"
    pros: ["M13 işlerine odaklanılır"]
    cons: ["Kurma ve çalıştırma komutları panelde görünmez"]
recommended: 1
decision: "Çalıştır: parametresiz komutlar düğme olur, çıktı canlı akar, durdurulabilir"
note: parametreliler bir modal ile parametre alabilir
decided_at: 2026-12-23T22:53:38.663Z
---

**Bağlam:** [[IDEA-008]]: panel justfile'ı teşvik etsin, komutlar panelde buton ve modal form olarak görünsün. Panel bugün projenin kendi komutları için genel bir "çalıştır" düğmesi sunmuyor; bu yeni bir ürün yönü.

**Bilinen:** `just --dump --dump-format json` komutları, açıklamaları ve parametreleri veriyor (architect just 1.59'da denedi), yani justfile'ı kendimiz çözümlemeyiz. `just` ya da justfile yoksa bölüm görünmez.

**Oylar:** yalnız göster 2 (architect, designer), çalıştır 1 (developer), ertele 1 (product-manager). product-manager'ın notu: "yalnız göster" daha güvenli ama düğmeyle çalıştırma isteğini karşılamıyor.

**Bekleyen:** yalnız [[IDEA-008]]. Kabul edersen FEAT ve SPEC açılır; [[PLAN-017]] bunu beklemez.
