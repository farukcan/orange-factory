---
title: Görsel editör bileşenini ekle
status: todo
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[SPEC-005]] onaylanınca başlar. Kurulum [[AD-004]].

## Yapılacaklar

1. `@milkdown/crepe` 7.26.1'i `devDependencies`'e ekle (sürüm sabit).
2. Lazy yüklenen editör bileşeni: gövdeyi alır, "değişti" haberini ve istenince markdown'ı verir. `CrepeBuilder` + code-mirror, list-item, link-tooltip, cursor, image-block, block-edit, toolbar, placeholder, table.
3. Serializer ekleri: `[[ID]]` / `[!NOTE]` text handler'ı, kod bloğunda `meta` ([[SPEC-005]]).
4. Kod bloğu dilleri: `CrepeBuilder` dil listesi getirmiyor; gereken birkaç dili ver, chunk'ı ölç.
5. Tema: `--crepe-*` değişkenlerini panelin token'larına bağla (`--cell`, `--ink`, `--accent`…); kod bloğu `--code-bg`. Metinler `locale` ile TR ve EN.
6. Görsel yolları: `![](/yol)` panelin dosya adresinden gösterilsin, dosyada yol değişmesin (`proxyDomURL`; spike'ta denenmedi). Dış URL'de önizlemenin bugünkü kuralı neyse o. `![](/video.mp4)` ve ses dosyaları da burada denenmeli: spike'ta denenmedi, Crepe'in görsel bloğu bunları resim sanabilir.

**Doğrulama:** fixture testi: `docs/`'taki gövdeler + dipnot, HTML, yorum, kod meta, ref link örnekleri; dokunmadan 0 bayt fark, bir harf ekleyince diğer bloklar aynı. Spike'ta `Editor.enableView(false)` ile node'da, jsdom'suz çalıştı. Build'de giriş bundle'ı büyümüyor.
