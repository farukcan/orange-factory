---
title: Görsel editörde blok tutamacını ve + düğmesini küçült, sol boşluğu daralt
status: todo
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

**Olan:** satırın solundaki tutamaç (`::`) ve `+` 32'şer px; ikisi 66px, 16px aralıkla solda 84px boşluk istiyor. Sağda boşluk 26px, metin sağa kaymış duruyor.

**Olması gereken:** düğmeler küçük, sol boşluk ona göre dar; asimetri belirgin azalır.

## Yapılacaklar

1. `web/src/styles/visual-editor.css`: `.milkdown-block-handle .operation-item` ve içindeki `svg` küçülür (öneri: düğme 20px, ikon 16px). Crepe'in varsayılanı `block-edit.css`'te: 32px ve 24px.
2. Aynı dosyada `.ProseMirror`'ın sol `padding`'i yeni genişliğe iner (öneri: 20 + 2 + 20 + 16px aralık = 58px) ve üstündeki yorum güncellenir. Aralık da daralacaksa ayarı `web/src/files/visual/builder.ts`'te aranır.

**Doğrulama:** Dosyalar, kart detayı ve yeni kart formunda, açık ve koyu temada:

- Düğmeler metnin üstüne binmiyor, soldan kırpılmıyor; paragraf, başlık, liste, tablo ve kod bloğunda ilk satırla hizalı.
- `+` menüyü açıyor, `::` bloğu sürüklüyor.
- 720px altında Crepe tutamacı gizliyor; orada boş kalan sol boşluğa da bak.
