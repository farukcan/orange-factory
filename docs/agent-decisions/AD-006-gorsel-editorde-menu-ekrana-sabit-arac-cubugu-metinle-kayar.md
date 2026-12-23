---
title: Görsel editörde menü ekrana sabit, araç çubuğu metinle kayar, editör en
  az 120px
status: active
created: 2026-12-23
session: 44e93b2a-9b49-4c8a-aed1-69292722737c
agent: developer
---

[[AD-004]]'ün devamı, [[JOB-078]]'de alındı.

- **`/` menüsü** `position: fixed`: küçük dialog kırpmıyor. Metin kayınca imleci izler, imleç görünmez olunca kapanır.
- **Araç çubuğu ve link kutusu** metnin içinde kalır: Crepe bunlara konum ayarı vermiyor. Tek satırın altına sığsınlar diye `.visual-editor` en az 120px.
- **Kod dili düğmesi** dilin önünde "Dil: " / "Language: " gösterir (CSS `::before`); Crepe'te bu düğmeye ad verme ayarı yok.

**Geri alma:** `web/src/files/visual/slash-menu.ts` ve `web/src/styles/visual-editor.css`; dosya biçimine etkisi yok.
