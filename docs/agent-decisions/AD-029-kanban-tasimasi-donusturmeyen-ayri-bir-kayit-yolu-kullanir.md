---
title: Kanban taşıması dönüştürmeyen ayrı bir kayıt yolu kullanır
status: active
created: 2026-12-26
session: 54a8e028-07cb-40d0-9868-2c25a40ccd7c
agent: developer
---

**Karar:** kanban taşıması `PUT /api/files/field` ile yazar (metin aynen kalır). `PUT /api/files/file` editörün kaydıdır ve base64 görselleri dosyaya çıkarır ([[MD-035]]).

**Gerekçe:** ikisi aynı yolu kullanıyordu, MD-035 alan yazmasının dönüştürmemesini istiyor. İstekte bayrak yerine ayrı yol.

**Geri alma:** yolu kaldır, `useKanbanMove.ts`'i `/api/files/file`'a döndür. İş: [[JOB-135]].
