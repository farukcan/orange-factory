---
title: Dipnotta liste sonrasındaki boş paragrafı <br /> olarak yazma
status: todo
created: 2026-12-27
---

[[JOB-144]] QA'sında bulundu (o işte bilerek dışarıda bırakıldı).

## Sorun

**Adımlar:**
1. İçeriği `T[^1]`, boş satır, `[^1]: not`, boş satır, 4 boşluk girintili `- a` olan bir `.md` dosyasını Editör modunda aç.
2. Listeden sonra, dipnotun içinde boş bir paragraf bırak (Enter ile listeden çık) ve Kaydet.

**Olan:** dosyaya `    <br />` yazılır; Önizleme bunu harf harf gösterir. Alıntı ya da liste içine gömülü dipnotun sonundaki boş paragrafta da aynı.

**Olmalı:** fazladan `<br />` yazılmaz; iki liste birleşmez.

## Doğrulama

`test/visual-editor.test.ts`'teki `without` yardımcısıyla `T[^1]\n\n[^1]: n\n\n    - a\n\n    GONE` girdisinde çıktıda `<br />` yok.
