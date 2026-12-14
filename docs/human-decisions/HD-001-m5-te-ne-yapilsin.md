---
title: M5'te ne yapılsın?
status: decided
created: 2026-12-14
priority: high
session: 75b20848-6770-4754-b633-8759ad76b738
meeting: MTG-001
options:
  - title: "npm yayını: public `orange-factory`, MIT"
    pros: ["Dışa açılmanın önündeki engel kalkar", "GitHub'dan kurulumdaki build kalkar", "Geçiş yükü büyümeden yapılır"]
    cons: ["Publish geri alınması zor", "Kurulu projelerde komut geçişi gerekir"]
  - title: "npm yayını: scoped `@farukcan/orange-factory`, MIT"
    pros: ["Ad hesaba bağlı, çakışma riski yok", "Diğer kazanımlar aynı"]
    cons: ["Komut daha uzun", "Publish geri alınması zor"]
  - title: "Yayın yok, sırada oturumlar arası arama"
    pros: ["'Bu karar hangi oturumda verildi?' sorusunu cevaplar"]
    cons: ["Spec yok, performans riski var", "Komut geçiş yükü büyümeye devam eder"]
  - title: "Yayın yok, sırada kart görünümleri"
    pros: ["Küçük ve düşük riskli"]
    cons: ["Somut şikayet yok, değeri düşük"]
recommended: 1
decision: "npm yayını: public `orange-factory`, MIT"
note: M5 bu.
decided_at: 2026-12-14T18:57:57.841Z
---

**Bağlam:** [[MTG-001]] sıralaması: npm yayını, sonra arama, sonra kart görünümleri. Üç katılımcı da yayını ilk sıraya koydu.

**Neden önemli:** Paket adı, lisans ve komut metni kurulu her projeye yazılıyor. Panel yalnız senin için kalacaksa yayının önceliği düşer; bunu notta belirt. Adın npm'de boş olduğunu developer ve product-manager registry'den kontrol etti.

**Bekleyen:** M5 planı. M4'ün kapanması bu karara bağlı değil ([[MD-001]]).
