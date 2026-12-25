---
title: Görsel editörün üstünde kalan çubuklar kendini ölçer, imleç ve menü ona
  göre hesaplanır
status: active
created: 2026-12-25
session: 8f9f01a7-e3fa-4608-bac6-8339e6af57b7
agent: developer
---

[[MD-034]]'ün uygulaması, [[JOB-114]]'te alındı.

- **Karar:** dosya çubuğu (`FileHead`) kendi yüksekliğini ölçüp CSS'e verir. Kart gövdesinin mod çubuğu onun altına yapışır. Dar ekranda dosya adı kayar, yalnız düğme satırı kalır.
- **Kaydın reddi** (çakışma, hata) çubukla birlikte üstte kalır: belgenin sonunda Kaydet'e basan görmezdi.
- **İmleç ve `/` menüsü** görünür alanı çubukların o anki yerinden ölçer (`visible-area.ts`).
- **Denendi, bırakıldı:** `scroll-padding-top`. Klavyeyle Kaydet'e gelince sayfa 420px sıçrıyordu.
- **Yalnız görsel editör açıkken.** Kaynak modu için ([[JOB-115]]) kutuya `grow` sınıfı yeter; imleç payı Monaco'da ayrıca gerekir.
- [[AD-006]]'daki "en az 120px" kalktı: kutu artık araç çubuğunu kırpmıyor.

**Geri alma:** `web/src/files/FileHead.tsx`, `web/src/files/visual/visible-area.ts` ve `files.css`'teki `.grow` kuralları; dosya biçimine etkisi yok.
