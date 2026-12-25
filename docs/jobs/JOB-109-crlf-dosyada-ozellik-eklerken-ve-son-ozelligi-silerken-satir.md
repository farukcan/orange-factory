---
title: CRLF dosyada özellik eklerken ve son özelliği silerken satır sonlarını koru
status: done
created: 2026-12-24
plan: PLAN-016
story: STORY-008
---

[[JOB-088]] QA'inde bulundu. [[JOB-088]] ile main'deki [[JOB-090]] birleşince ortaya çıkar: git çakışması yok, ama iki değişiklik birbirini görmüyor. [[JOB-088]] birleştikten sonra yapılır. İçerik kaybı yok, öncelik düşük.

İkisi de birleşmiş kodun geçici kopyasında, `web/src/files/properties.ts` üzerinden denendi.

**1. Son özelliği silmek.** `---\r\na: 1\r\n---\r\nBir.\r\n` dosyasında `a` silinir.
- **Olan:** `---\r\n{}\r\n---\r\nBir.\r\n`; boş blok kalır.
- **Olması gereken:** LF dosyadaki gibi blok kalkar: `Bir.\r\n`.
- **Yer:** `NO_FIELDS` yalnız LF ile karşılaştırılıyor.

**2. Frontmatter'sız dosyaya ilk özellik.** `Bir.\r\nIki.\r\n` dosyasına `a: v` eklenir.
- **Olan:** `---\na: v\n---\nBir.\r\nIki.\r\n`; satır sonları karışır.
- **Olması gereken:** blok da CRLF.
- **Yer:** `fileText`, `withFields`'e yalnız boş `head`'i veriyor; satır sonu gövdeden okunamıyor.

**Doğrulama:** `test/properties.test.ts`'e iki durum.

- panel: todo → doing · work.start · 2026-12-25 01:31

## Sonuç

`fileText` (`web/src/files/properties.ts`) iki durumda da satır sonunu koruyor:
- **Son özellik:** boş blok CRLF dosyada da kalkar.
- **İlk özellik:** frontmatter'sız dosyada blok, gövdenin ilk satır sonuyla yazılır.

**Doğrulama:** `test/properties.test.ts`'e iki durumu kapsayan test eklendi; eski kodda düşüyor, yenide geçiyor. Typecheck ve build temiz. Testlerde kalan tek hata `cards-api.test.ts` dosya izleme (sandbox, EMFILE); eski kodda da düşüyor.

**Denenmedi:** gerçek tarayıcı.

## QA

**QA: geçti**

- **Son özelliği silmek:** `---\r\na: 1\r\n---\r\nBir.\r\n` → `Bir.\r\n`.
- **İlk özellik:** `Bir.\r\nIki.\r\n` + `a: v` → `---\r\na: v\r\n---\r\nBir.\r\nIki.\r\n`; geri silince dosya ilk haline döner.
- **Kaydetme:** ikisi de çalışan panelin API'siyle geçici projeye kaydedildi, diskteki sonuç aynı.
- **LF ile karşılaştırma:** 483 birleşimde (yorum, liste, çok satırlı değer, `{}` ve boş blok, `---` ile başlayan gövde, sonu satırsız dosya) CRLF sonucu LF sonucunun aynısı, yalnız satır sonu farklı.
- **Uçlar:** boş dosya, satır sonu olmayan dosya (blok LF), 500 bin satır sorunsuz. Satır sonu karışık dosyada blok ilk satır sonunu alır, gövde değişmez.
- **Test:** yeni test eski kodda düşüyor, yenide geçiyor; iki durumu da kapsıyor, ek test gerekmedi. Typecheck ve build temiz. Tüm testlerde 871 geçti, 1 düştü: `cards-api.test.ts` dosya izleme (EMFILE). Eski kodda da aynı hatayla düşüyor.

**Denenmedi:** gerçek tarayıcı. Sandbox headless Chromium'u açtırmıyor (Mach port izni), bu yüzden düğme tıklamaları sınanmadı.

- panel: review → done · work.merge · 2026-12-25 02:49
