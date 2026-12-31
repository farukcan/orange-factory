---
agent: developer
title: Dipnotta liste sıkılığını footnote indent token'ını linePrefix yaparak düzelt
status: active
created: 2026-12-31
---

Karar: dipnottaki listelerin sıkı/gevşek okunması, `gfmFootnoteDefinitionIndent` token'ı `linePrefix` yapılarak parser seviyesinde düzeltildi (`web/src/files/footnote-indent.ts`; Editör ve Önizleme kullanır). İş: [[JOB-201]].

Gerekçe: `mdast-util-from-markdown` listeden sonraki boş satırı ararken bu token'ı tanımayıp duruyor. Okunan ağacı sonradan düzeltmek her belirtiyi ayrı ayrı onarmayı gerektirir; token düzeltmesi [[JOB-202]]'deki gevşek listeyi de çözüyor.

Risk: token adı `micromark-extension-gfm-footnote` paketinin iç ayrıntısı. Ad değişirse `test/footnote-indent.test.ts` kalır.

Geri alma: plugin'i `builder.ts` ve `MarkdownPreview.tsx`'ten çıkar, dosyayı ve testlerini sil.
