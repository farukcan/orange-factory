---
title: Markdown editörüne görseli yapıştırarak ya da sürükleyerek eklerim
status: todo
created: 2026-12-26
feature: FEAT-012
---

Panel kullanıcısı olarak, markdown yazarken ekran görüntüsünü doğrudan editöre eklemek istiyorum; dosyayı elle projeye koyup yolunu yazmak istemiyorum. Agent da base64 metni değil, kısa bir yol okusun.

Kurallar: [[MD-035]], [[MD-036]]. Fikir: [[IDEA-017]].

İşler, sırayla: [[JOB-135]] (server) → [[JOB-136]] (yapıştır, sürükle) → [[JOB-137]] ("Dosya seç").

```mermaid
flowchart LR
  y["Yapıştır / sürükle / Dosya seç"] --> e["Editör: base64"]
  e -- Kaydet --> s[Server]
  s --> g["assets/hash.png"]
  s --> m["X.md: göreli yol"]
  m --> a["Agent yalnız yolu okur"]
```

## Kabul ölçütleri

- [ ] Dosyalar'daki `.md`, kart gövdesi ve yeni kart formunda yapıştırılan ya da sürüklenen görsel, imlecin ya da bırakılan yerin orada görünür. Kaydet'e dek diske yazılmaz.
- [ ] Kaydedince görsel markdown'ın yanındaki `assets/`'e yazılır, metinde göreli yol olur. Eklenen görsellerden dosyada `data:image` kalmaz.
- [ ] Kayıttan sonra Editör ve Önizleme görseli gösterir, "kaydedilmemiş" görünmez, imleç ve undo korunur.
- [ ] Aynı içerik tek dosya olur; farklı içerikler aynı adla gelse de ayrı dosya olur. Var olan dosyanın üstüne yazılmaz.
- [ ] Görsel yazılamazsa ya da dosya diskte değişmişse markdown değişmez, editördeki metin ve görsel kaybolmaz.
- [ ] 10 MB'tan büyük ya da başka türde dosya, nedenini söyleyen bir hatayla reddedilir.
- [ ] Birden çok görsel sırasıyla eklenir.
- [ ] `/` → Görsel kutusunda "Dosya seç" klavyeyle çalışır; adres yazma bugünkü gibi kalır.
- [ ] Kod bloğundaki `data:image` metni ve frontmatter değişmez. Düz metin yapıştırma ve blok sürükleme bugünkü gibi çalışır.
- [ ] Ekleme ve hata ekran okuyucuya duyurulur; metinler TR / EN.

## Kapsam dışı

Kaynak ve Ham'da yapıştırma, agent ve skill dosyaları, SVG, video, küçültme, alt metni editörde değiştirme, kullanılmayan görselleri temizleme.
