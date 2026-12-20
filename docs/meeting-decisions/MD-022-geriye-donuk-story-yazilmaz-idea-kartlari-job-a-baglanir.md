---
title: "Geriye dönük story yazılmaz; IDEA kartları JOB'a bağlanır"
status: active
created: 2026-12-21
meeting: MTG-005
---

**Karar:** FEAT-001…009 için geriye dönük story yazılmaz; story yalnız yeni iş için açılır. IDEA şemasında `done` yok, `accepted` son durumdur: statü değişmez. Eksik olan IDEA-001, 002, 004 ve 005'ten kendilerini yapan JOB'lara (IDEA-003'te olduğu gibi) link eklenir; bu [[MD-021]] paketine girer.

**Neden:** product-manager: kabul ölçütleri spec'lerde zaten var, story boşa iş. Architect ve product-manager IDEA şemasını okudu: kapatılacak statü yok, eksik olan yalnız bağlantı. Developer "IDEA'lar kapatılmalı" demişti; şemayı görünce bu düzeldi.

**İtirazlar:** yok.

**Etkilediği işler:** `docs/ideas/IDEA-001`, `002`, `004`, `005`.
