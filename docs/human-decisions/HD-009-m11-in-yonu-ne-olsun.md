---
title: M11'in yönü ne olsun?
status: decided
created: 2026-12-21
priority: normal
session: 8388407b-a82f-437e-9d1d-7d9e14c1aaa4
meeting: MTG-005
options:
  - title: "Sağlamlaştırma: büyük repo'da worktree süresi, sandbox kurulamayan makine, `save.ts` yarışı, uçtan uca elle test (Init → kart → Başlat → İncele → Merge)"
    pros: ["Kapsam geniş, kanıt az (SPEC-003 A1 küçük bir repo'da denendi)", "Risk listesi somut: `save.ts`, `install.ts`, `finish.ts`, `search.ts` içindeki `shortcut:` borçları"]
    cons: ["Kullanıcıya yeni özellik gitmez"]
  - title: "Dışarıdan kullanıcı deneyimi: İngilizce README, başlangıç rehberi, boş projede ilk açılış"
    pros: ["Başkası kullanacaksa ilk engel bu", "Designer'ın boş durum bulguları burada"]
    cons: ["Hedef kitle yalnız sensen boşa gider"]
  - title: "Kapsam dışındakiler: dark mode, çoklu proje, oturum-kart otomatik bağlama"
    pros: ["Yeni yetenek"]
    cons: ["Spec §10 bunları bilerek dışarıda bıraktı; neden değiştiği kartta yazılmalı"]
recommended: 1
decision: "Kapsam dışındakiler: dark mode, çoklu proje, oturum-kart otomatik bağlama"
decided_at: 2026-12-20T22:52:04.490Z
---

**Bağlam:** [[MTG-005]]. Kartlara göre her şey `done`. Product-manager'ın sorusu: ürünü yalnız sen mi kullanacaksın, dışarıdan kullanıcı da mı? Developer: "genel kullanıma hazır" mı, 0.1.x dogfood mu? Cevap sıradaki işi belirler. Seçenekler birlikte de seçilebilir (not alanına yaz).

**Bekleyen:** yeni PLAN kartı ([[MD-021]] paketinden sonra).
