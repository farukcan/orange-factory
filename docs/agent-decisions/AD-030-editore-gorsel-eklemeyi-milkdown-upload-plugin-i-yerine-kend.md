---
title: Editöre görsel eklemeyi Milkdown upload plugin'i yerine kendi paste ve
  drop props'uyla yap
status: active
agent: developer
session: 9b1b0773-cc23-4157-bef5-27565902c4c6
created: 2026-12-27
---

**Karar** ([[JOB-136]], kural [[MD-036]]):
- Milkdown `uploadPlugin` çıkarıldı; yapıştırma ve bırakma `editorViewOptions.handlePaste` / `handleDrop` ile tek yoldan
  geçer (`web/src/files/visual/images.ts`). İşte yazılan "kendi yükleyicimiz" yerine.
- Görselin türü dosya adından değil ilk baytlardan gelir (`shared/images.ts`, server ile ortak).

**Neden:** `clipboard` plugin'i yükleyiciden önce çalışıyor (dosya adını ya da yanındaki HTML'i yapıştırıyor);
`upload` plugin'i dosya taşıyan her bırakmayı yuttuğu için editör içinde görsel taşımayı da engelliyor. Ad yalan
söylerse server görseli base64 bırakıyor.

**Geri alma:** `builder.ts`'te plugin'i geri koyup handler satırını silmek.
