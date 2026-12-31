---
title: Dipnottaki gevşek liste için JOB-201'in parser düzeltmesi birebir alındı
status: active
created: 2026-12-31
---

Karar: [[JOB-202]] için ayrı bir düzeltme yazılmadı. [[JOB-201]]'deki `web/src/files/footnote-indent.ts` ve `builder.ts` satırları `of/JOB-202` branch'ine birebir kopyalandı ([[AD-058]]).

Gerekçe: kök neden aynı (`gfmFootnoteDefinitionIndent` token'ı). İlk denenen çözüm (parse sonrası `list.spread` tahmini) madde içi boş satırı olan sıkı listeye yeni boş satır ekliyordu. Birebir kopya, branch'i tek başına çalışır kılar ve merge'ü kolaylaştırır. Önizleme değişikliği JOB-201'de kaldı.

Geri alma: `of/JOB-202` commit'ini geri al. JOB-201 bu dosyayı commit'ten önce değiştirirse, merge'de JOB-201'in hali alınır.
