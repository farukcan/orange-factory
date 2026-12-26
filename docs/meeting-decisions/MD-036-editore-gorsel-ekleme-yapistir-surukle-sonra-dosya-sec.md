---
title: "Editöre görsel ekleme: yapıştır, sürükle, sonra Dosya seç"
status: active
created: 2026-12-26
meeting: MTG-009
---

**Karar:** görsel editöre görsel önce yapıştırma ve sürüklemeyle, ardından "Dosya seç" düğmesiyle eklenir. Hikâye üçü de olmadan bitmez.

- **Yüzeyler:** Editör modu olan yerler: Dosyalar'daki `.md`, kart gövdesi, yeni kart formu.
- **Dışarıda:** Kaynak ve Ham'da yapıştırma, agent ve skill dosyaları, video, görsel küçültme, kullanılmayan görselleri temizleme.
- **"Dosya seç":** `/` → Görsel kutusuna tek düğme. Yapıştırmayla aynı ekleme fonksiyonunu kullanır.
- **Alt metin:** dosya adı; panodan gelen adsız görselde "Ekran görüntüsü". İlk sürümde Kaynak'tan değiştirilir.
- **"Görseli kopyala":** panoda HTML de olsa, düz metin boşsa ya da yalnız dosya adıysa görsel eklenir. Metin taşıyan pano (Word, Excel) bugünkü gibi metin yapıştırır.
- **Kayıttan sonra** editöre dokunulmaz; imleç, kaydırma ve undo kalır. `text` ve `saved` server'ın döndürdüğü metni alır.

**Neden:** klavyeyle dosya eklemenin açık bir yolu olmalı, ama yapıştırma onu beklememeli. Editöre dokunmamak en az kodla imleci ve undo'yu korur.

**İtirazlar**
- Kayıttan sonra editör (3-1): developer adreslerin editörde de değişmesini istedi. Kabul edilen bedel: aynı editörde yazmaya devam edip kaydetmeden Kaynak'a geçen, base64'ü yeniden görür. Dosyaya yine yol yazılır.
- Alt metin (3-1): developer boş kalsın istedi, çünkü Crepe'in hazır kancası yetmiyor, kendi yükleyicimiz gerekiyor.
- "Dosya seç": tur 2'de 2-2, ayrı iş olunca 4-0.

**Etkilediği işler:** [[JOB-136]], [[JOB-137]], [[STORY-016]]. Kayıt kuralları: [[MD-035]].
