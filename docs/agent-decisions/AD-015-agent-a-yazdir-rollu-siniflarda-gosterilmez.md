---
title: Agent'a yazdır rollü sınıflarda gösterilmez
status: active
created: 2026-12-24
session: e4d057d8-a9df-40ee-91b3-8a1584cf831f
agent: developer
---

[[JOB-100]]'de alındı.

- **Karar:** "Agent'a yazdır" yalnız rolsüz sınıflarda görünür; toplantı ve karar sınıflarında yok.
- **Neden:** toplantıyı "Toplantı başlat" açar ([[MD-024]]), elle açılan toplantı kartının moderatörü olmaz. Kararları agent'lar iş sırasında `/of-decide` ile yazar.
- **Karar:** prompt ayrı bir dosyada değil, `workPrompt` gibi i18n sözlüğünde (`writeCardPrompt`).
- **Neden:** insan prompt'u dialog'da görüp düzenliyor, kendi dilinde olmalı. `writePrompt.ts`'inki görünmediği için İngilizce.
- Prompt `/of-card` ile başlamaz: Claude Code onu komut sayar, skill kurulu değilse oturum hata verirdi.

**Geri alma:** `web/src/pages/CardClassPage.tsx`'te `settings.role === null` koşulunu kaldır.
