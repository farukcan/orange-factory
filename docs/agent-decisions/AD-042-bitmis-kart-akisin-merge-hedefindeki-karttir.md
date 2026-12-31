---
title: Bitmiş kart, akışın merge hedefindeki karttır
status: active
created: 2026-12-30
agent: developer
---

**Karar** ([[JOB-150]], [[MD-041]])
- Kart, statüsü sınıfın `work.merge` haritasındaki bir hedefteyse bitmiştir (`isFinished`, `web/src/work/card-work.ts`); "Başlat" o zaman ikincildir. `work` haritası ya da `merge` hareketi olmayan sınıfta "Başlat" birincil kalır.
- Kapalı "Şablon güncellemeleri" `<details>` değil, `aria-expanded` düğmesidir: "Tümünü uygula" `summary` içine konamaz.

**Neden:** `merge` hedefi projede "iş bitti"nin var olan tanımı ([[MD-027]]), statü adı koda yazılmaz.

**Geri alma:** `WorkPanel.tsx`'teki koşul ve `TemplateUpdates.tsx`'teki başlık geri alınır.
