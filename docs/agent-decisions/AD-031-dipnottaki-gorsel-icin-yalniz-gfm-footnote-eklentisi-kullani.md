---
title: Dipnottaki görsel için yalnız GFM footnote eklentisi kullanılır
status: active
created: 2026-12-27
---
session: oturum `of/JOB-143`, agent: developer.

**Karar:** server'ın görsel çıkarma ayrıştırıcısına tam GFM değil, yalnız `micromark-extension-gfm-footnote` + `mdast-util-gfm-footnote` eklendi (`dependencies`). İş: [[JOB-143]], kurallar: [[MD-035]].

**Gerekçe:** CommonMark'ın kaçırdığı tek görsel yeri dipnot metni; tablo ve diğer GFM yapıları olmadan da görsel bulunuyor.

**Geri alma:** iki bağımlılığı ve `fromMarkdown` seçeneklerini kaldır.
