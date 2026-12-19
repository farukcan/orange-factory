---
title: "Proje akışı: aşamalar, aşama başına agent ve geçişler"
status: idea
created: 2026-12-16
---

Proje sahibi her kart sınıfı (STORY, SPEC, FEAT, JOB, …) için aşamaları, her aşamada çalışacak agent'ı ve aşamalar arası geçişleri tek yerde tanımlar ve panelden düzenler. Geçişi insan, bir panel olayı (tur bitti, merge) ya da agent tetikleyebilir. Panel bu tanımdan şema enum'unu, sınıfın `work:` haritasını ([[MD-015]]) ve başlatma dialoğundaki varsayılan agent'ı üretir.

**Sıra:** [[SPEC-003]] bunu beklemez. Spec'i A2'den sonra, `work:` haritası gerçek kullanımda görüldükten sonra yazılır; yapımı A3'ten sonra başlar. Bu arada `work:` haritası elle yazılır ve agent seçici varsayılanı kartın son oturumundaki agent olur.

**Açık:** statü kategorisi (todo/active/done) gerekli mi ([[MD-015]]'te şimdilik hayır); aşama başına agent eşlemesinin prior art'ı bulunamadı (Linear, GitHub Projects, Vibe Kanban'da doğrulanmadı).

Toplantı: [[MTG-004]].
