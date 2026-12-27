---
title: Canlı durum şekille de ayrılır; kırmızı zemin yazısı ayrı --on-red
  token'ı kullanır
status: active
created: 2026-12-27
agent: developer
session: 805d7f63-5452-4183-9c81-939baa777110
---

[[JOB-152]] sırasında.

**Karar**
- Canlı nokta: içi boş kare bekliyor, daire çalışıyor, üçgen izin bekliyor. Menü rozetleri de aynı dili kullanır (daire / içi boş / dolu kare).
- `--on-accent` açık temada koyu olunca kırmızı rozet okunmaz olacaktı; kırmızı zemin için `--on-red` eklendi.
- Alt sayfada menü bağlantısı `aria-current="true"`, sayfanın kendisinde `page`.

**Gerekçe:** renk tek ayırt edici olmasın; kontrast iki zeminde ayrı yönde.

**Geri alma:** `web/src/styles/base.css`, `theme.css`, `Sidebar.tsx`, `ClassNav.tsx`.
