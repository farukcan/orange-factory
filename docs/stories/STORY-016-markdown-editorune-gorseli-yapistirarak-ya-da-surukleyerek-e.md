---
title: Markdown editörüne görseli yapıştırarak ya da sürükleyerek eklerim
status: doing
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

- [x] Dosyalar'daki `.md`, kart gövdesi ve yeni kart formunda yapıştırılan ya da sürüklenen görsel, imlecin ya da bırakılan yerin orada görünür. Kaydet'e dek diske yazılmaz. _Kanıt: [[JOB-136]] QA (`.md`); kart gövdesi ve yeni kart formu [[JOB-136]] "Sonuç", [[JOB-137]] QA. Gerçek pano ve Finder denenmedi (olaylar sayfa içinde üretildi)._
- [x] Kaydedince görsel markdown'ın yanındaki `assets/`'e yazılır, metinde göreli yol olur. Eklenen görsellerden dosyada `data:image` kalmaz. _Kanıt: [[JOB-135]] QA; `.markdown` ve dipnot boşluğu [[JOB-143]] QA._
- [x] Kayıttan sonra Editör ve Önizleme görseli gösterir, "kaydedilmemiş" görünmez, imleç ve undo korunur. _Kanıt: [[JOB-136]] QA; `textAfterSave` testi._
- [x] Aynı içerik tek dosya olur; farklı içerikler aynı adla gelse de ayrı dosya olur. Var olan dosyanın üstüne yazılmaz. _Kanıt: [[JOB-135]] QA; `test/images.test.ts`._
- [ ] Görsel yazılamazsa ya da dosya diskte değişmişse markdown değişmez, editördeki metin ve görsel kaybolmaz.
- [x] 10 MB'tan büyük ya da başka türde dosya, nedenini söyleyen bir hatayla reddedilir. _Kanıt: [[JOB-136]] ve [[JOB-137]] QA._
- [x] Birden çok görsel sırasıyla eklenir. _Kanıt: `test/editor-images.test.ts` "puts the images in order"._
- [x] `/` → Görsel kutusunda "Dosya seç" klavyeyle çalışır; adres yazma bugünkü gibi kalır. _Kanıt: [[JOB-137]] QA (ikinci tur)._
- [x] Kod bloğundaki `data:image` metni ve frontmatter değişmez. Düz metin yapıştırma ve blok sürükleme bugünkü gibi çalışır. _Kanıt: `test/images.test.ts`, `test/editor-images.test.ts`; [[JOB-136]] "Sonuç" (editör içi sürükleme)._
- [x] Ekleme ve hata ekran okuyucuya duyurulur; metinler TR / EN. _Kanıt: koddan: `aria-live` ve `role="alert"`, metinler TR / EN (`VisualEditor.tsx`). Ekran okuyucuyla denenmedi._

## Kapsam dışı

Kaynak ve Ham'da yapıştırma, agent ve skill dosyaları, SVG, video, küçültme, alt metni editörde değiştirme, kullanılmayan görselleri temizleme.

## Neden açık (2026-12-31)

Beşinci ölçüt sağlanmıyor: kayıt sürerken diskte değişen dosyanın üstüne yazılıyor. [[JOB-135]] QA bulmuştu; güncel `main`'de 9 MB görselle yeniden üretildi (dışarıdan yazılan metin gitti, kayıt 409 dönmedi). Sürüm çakışması ve görsel yazılamaması halleri sağlanıyor (`test/images.test.ts`). İş: [[JOB-190]].
