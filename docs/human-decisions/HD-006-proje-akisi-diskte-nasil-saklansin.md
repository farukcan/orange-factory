---
title: Proje akışı diskte nasıl saklansın?
status: decided
created: 2026-12-21
priority: normal
session: dc342db3-5b62-4286-9045-09a4dd89c1b8
options:
  - title: "A: bugünkü iki dosya (aşamalar schema.yaml enum'unda, geçiş/agent/auto index.yaml work:'de)"
    pros: ["Kurulu projelerde göç yok; bugünkü work: haritası aynen geçerli", "Her bilgi tek yerde yazılı, kopya bayatlamaz", "Daha az kod"]
    cons: ["Elle okurken iki dosyaya bakılır", "Bir aşamanın agent'ı ve geçişleri ayrı satırlarda durur"]
  - title: "B: index.yaml'da tek flow: bloğu; panel schema.yaml enum'unu ve work:'ü ondan üretir"
    pros: ["Akış tek yerde, aşama aşama okunur", "YAML'ı elle yazana daha rahat"]
    cons: ["Aşama listesi iki yerde durur: flow: elle değişip schema.yaml değişmezse sınıf hatalı olur", "Kurulu projelerde work: → flow: göçü ve şablon güncellemesi gerekir", "Daha çok kod"]
recommended: 1
decision: "A: bugünkü iki dosya (aşamalar schema.yaml enum'unda, geçiş/agent/auto index.yaml work:'de)"
decided_at: 2026-12-20T21:03:09.230Z
---

**Bağlam:** [[SPEC-004]] ([[FEAT-010]]): panele "Akış" sayfası geliyor; her kart sınıfı için aşamalar, aşamanın agent'ı, geçişler
ve otomatik başlatma tek tabloda düzenlenir. Sayfa iki seçenekte de **aynı görünür ve aynı çalışır**; fark yalnız "Kaydet"in diske
nasıl yazdığı, yani dosyaları elle açan sen ve agent'lar görür. Karşılaştırma ve örnek YAML: [[SPEC-004]] "Açık sorular 1".

**Neden önemli:** `index.yaml` biçimi kurulu projelere şablon güncellemesiyle gider; sonradan değiştirmek göç demek.

**Bekleyen:** [[SPEC-004]]'ün onayı ve yapımı. Spec A'ya göre yazıldı; B seçilirse "Temel fikir" ve "Doğrulama" yeniden yazılır.
