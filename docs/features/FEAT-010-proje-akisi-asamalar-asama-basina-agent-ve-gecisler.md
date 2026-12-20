---
title: "Proje akışı: aşamalar, aşama başına agent ve geçişler"
status: building
plan: PLAN-014
created: 2026-12-16
---

Proje sahibi her kart sınıfı (STORY, SPEC, FEAT, JOB, …) için aşamaları, her aşamada çalışacak agent'ı ve aşamalar arası geçişleri tek yerde tanımlar ve panelden düzenler. Geçişi insan, bir panel olayı (tur bitti, merge) ya da agent tetikleyebilir. Panel bu tanımdan şema enum'unu, sınıfın `work:` haritasını ([[MD-015]]) ve başlatma dialoğundaki varsayılan agent'ı üretir.

**Spec:** [[SPEC-004]] (onaylı); yapım [[PLAN-014]].

Toplantı: [[MTG-004]].
