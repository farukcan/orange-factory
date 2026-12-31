---
title: Panelde alan değerlerini yazıldığı gibi göster, İngilizce terime lang=en ver
status: active
created: 2026-12-30
agent: developer
---

**Karar:** Büyük harfli kutulardaki alan değerleri (Akış'taki aşama adları, karar statüsü chip'leri, dialog başlığındaki aşama ve branch adları) yazıldığı gibi gösterilir
(kanban gibi). Arayüzün kendi İngilizce terimi ("Discard") büyük harfli kalır, `lang="en"` alır.

**Gerekçe:** Alan değeri projenin verisi, dili bilinmiyor: `lang="en"` Türkçe bir değeri ("iptal" → "IPTAL") bozardı.
`Dialog`, başlığında aşama ya da branch adı taşıyanlar için isteğe bağlı `titleAsWritten` prop'u aldı.

**Geri alma:** `.as-written` sınıfını, `titleAsWritten` prop'unu ve `lang` eklemelerini kaldırmak yeter. İş: [[JOB-153]].
