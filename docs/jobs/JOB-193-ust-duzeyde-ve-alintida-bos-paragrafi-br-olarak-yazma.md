---
title: Üst düzeyde ve alıntıda boş paragrafı <br /> olarak yazma
status: todo
created: 2026-12-31
---

[[JOB-177]] QA'sında bulundu (o işin kapsamı dışında; `main`'de de böyle).

## Sorun

**Adımlar:**
1. İçeriği `- a`, boş satır, `p` olan bir `.md` dosyasını Editör modunda aç.
2. Listeden hemen sonra boş bir paragraf bırak (Enter ile listeden çık) ve Kaydet.

**Olan:** dosyaya `- a`, `<br />`, `p` yazılır; Önizleme `<br />` yazısını harf harf gösterir. Alıntının sonundaki boş paragrafta da aynı: `> p` içinde Enter → `> <br />`.

**Olmalı:** fazladan `<br />` yazılmaz; iki liste birleşmez (iki liste arasındaki durum [[JOB-177]]'de bilerek bırakıldı).

## Doğrulama

`test/visual-editor.test.ts`'teki `without` yardımcısıyla `- a\n\nGONE\n\np` ve `> p\n>\n> GONE` girdilerinde çıktıda `<br />` yok; dosya geri okununca aynı belge çıkar.

