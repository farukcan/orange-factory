---
title: Dipnota görsel ekleyince önizlemede görünen <br /> yazısını gider
status: todo
created: 2026-12-27
---

[[JOB-143]] QA'sında bulundu (o işin kapsamı dışında; görselin `assets/`'e yazılması çalışıyor).

## Sorun

**Adımlar:**
1. İçeriği `Metin[^1]` + boş satır + `[^1]: dipnot metni` olan `a.md`'yi Dosyalar'da Editör modunda aç.
2. İmleci dipnot metninin sonuna koy, bir PNG yapıştır, Kaydet.
3. Dosyayı yeniden aç, Önizleme'ye geç.

**Olan:** dosyaya görselden sonra dipnotun içine boş paragraf olarak `    <br />` yazılır; Önizleme dipnotta `<br />` yazısını harf harf gösterir.

**Olmalı:** dosyaya ve önizlemeye fazladan `<br />` gelmez.

## Doğrulama

Aynı adımlar; kaydedilen dosyada `<br />` yok.
