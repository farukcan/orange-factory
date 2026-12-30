---
title: Dipnota görsel ekleyince önizlemede görünen <br /> yazısını gider
status: done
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

- panel: todo → doing · work.start · 2026-12-27 19:01

## Sonuç

`of/JOB-144` branch'inde düzeltildi: markdown yazıcısı, dipnotta ilk paragraftan sonraki boş paragrafı artık yazmıyor (`web/src/files/visual/markdown-syntax.ts`).

- Gerçek panelde (headless) PNG yapıştır → Kaydet → Önizleme: dosyada ve önizlemede `<br />` yok.
- `typecheck` temiz; testler 1415 geçti, 2'si sandbox sınırından (`EMFILE`) kaldı.
- Bilerek dışarıda: dipnotun ilk bloğu olan, dipnot içinde listeden hemen sonra gelen ya da alıntı/liste içine gömülü dipnottaki boş paragraf hâlâ `<br />` yazılır.
- Daha önce dosyaya yazılmış `<br />` satırları temizlenmez.

## QA

QA: geçti

- Gerçek panel (headless), kartın adımları: PNG yapıştır → Kaydet → yeniden aç → Önizleme. Dosyada ve önizlemede `<br />` yok, görsel `assets/`'e yazıldı ve dipnotun içinde görünüyor.
- Editör round trip ile uç durumlar: ardışık boş paragraflar, kod bloğu / tablo / alıntı / başlık / ikinci dipnot öncesi, görseller arası. `<br />` yazılmıyor, dosya geri okununca aynı belge çıkıyor.
- `typecheck` temiz; testler 1416 geçti, 1 test + 1 hata sandbox sınırından (`EMFILE`). Eklenen 3 test yeterli, yeni test eklemedim.
- Kapsam dışı kalan `<br />` durumları (listeden sonra, gömülü dipnot): [[JOB-177]].

- panel: review → done · work.merge · 2026-12-27 19:10
