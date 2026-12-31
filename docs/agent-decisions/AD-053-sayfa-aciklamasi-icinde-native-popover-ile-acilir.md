---
title: Sayfa açıklaması "?" içinde native popover ile açılır
status: active
created: 2026-12-31
agent: developer
session: 861ff5ca-77df-49b2-86f3-ba63492e4d25
---

**Karar** ([[JOB-188]])
- `components/ui.tsx` `Help`: "?" düğmesi + `popover="auto"`. İlk kullanım Akış sayfası.
- Yüzdeler `format.ts` `percent()` ile (`toLocaleString`, `style: "percent"`); görsel büyüteçteki zoom oranı da dahil.

**Gerekçe:** Enter/Space ile açılıp kapanma, Esc, dışarı tıklayınca kapanma ve açık/kapalı bilgisi tarayıcıdan gelir; kod ve konumlandırma gerekmez.

**Geri alma:** `Help` yerine `<details>` koymak yeter.
