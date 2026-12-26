---
title: Tek bir fikir üzerine
status: done
created: 2026-12-26
participants:
  - designer
  - architect
  - developer
  - product-manager
max_rounds: 3
session: 4a5b1d82-7048-46ef-a7cb-61b1f9317a77
---

IDEA-017 "Markdown editöre yapıştırarak ya da sürükleyerek görsel eklensin" üzerine toplantı yapın, değerlendirin kararlar verin. en son kartlarını oluşturun.

**Kapsam (moderatör):** yalnız [[IDEA-017]]. Yöntem insanın isteğinde belli: görsel editöre base64 girer, kaydeden taraf onu dosyaya çevirir. Toplantı bunun nasıl ve hangi kapsamda yapılacağına karar verir.

## Tutanak

### Tur 1

**architect:** Kabul. Dönüşümü tek server fonksiyonu yapsın; dosya kaydı ve kart oluşturma onu çağırsın, yedekten dönme çağırmasın. Yer `assets/`, ad içeriğin hash'i: aynı görsel iki kez yazılmaz. Sıra: sürüm kontrolü, görseller, yedek, markdown. Görseli regex değil markdown parser'ı bulsun (denedi: kod bloğunu ayırıyor, 10 MB'ta 745 ms); parser bugün `devDependencies`'te, `dependencies`'e taşınmalı. Tanınmayan `data:` verisi olduğu gibi kalsın, yoksa eski dosya kaydedilemez.

**designer:** Kabul. Yapıştır ve sürükle yetmez: klavye için `/` → Görsel kutusunda "Dosya seç" şart. Kayıttan sonra imleç, kaydırma ve undo korunsun; editör yeniden kurulmasın. Kaydedilmemiş görsel Önizleme'de de görünsün. Görsel olmayan dosya görünür bir hatayla reddedilsin, editör dışına bırakılan dosya taslağı silmesin. Alt metin dosya adı olsun.

**developer:** Kabul. Crepe'in hazır yükleme kancası (`onUpload`) kullanılsın, bizim kapatma kodumuz silinsin. Editörde base64 kalsın; metin yalnız kayıtta üretildiği için her tuşta maliyet yok. Ad hash olursa kayıttan sonra editördeki base64'e dokunmak gerekmez: ikinci kayıt aynı dosyaya döner. Görseli bulmak için regex yeter. En büyük risk: kayıt artık kullanıcının metnini değiştiriyor.

**product-manager:** Kabul. [[FEAT-012]] altında yeni hikâye, iki iş (server, sonra editör), yeni plan. "Dosya seç" ilk sürümde olmasın. On kabul ölçütü yazdı. Uyarı: commit'lenen ekran görüntüsü sır taşıyabilir ve git geçmişinde kalır.

**Uzlaşma (4-0):** fikir kabul; yüzeyler Dosyalar'daki `.md`, kart gövdesi ve yeni kart formu; Kaynak/Ham'da yapıştırma ve agent/skill dosyaları dışarıda; PNG, JPEG, WebP, GIF, görsel başı 10 MB, SVG yok; yer `assets/`; silinen görselin dosyası kalır; spike yok; insana soru yok.

**Ayrılık:** parser mı regex mi, kayıttan sonra editördeki adres, "Dosya seç", dosya adı, eskiden kalan `data:image`'lar, alt metin, HTML'li pano, plan.

### Tur 2

Ayrılıklar oylandı. Moderatör oylamadan önce şunları koddan doğruladı: parser yalnız `devDependencies`'te; panoda HTML varsa Milkdown görsel dosyasını almıyor; Crepe'in yükleyicisi alt metni boş bırakıyor.

**architect:** Kayıttan sonra editöre dokunmamaya geçti; server cevabına yalnız `text` eklenir. "Dosya seç"i erişilebilirlik için ilk sürüme aldı. Denedi: parser frontmatter'daki görseli de buluyor, bu yüzden yalnız gövde ayrıştırılmalı. HTML `<img>` kapsam dışı.

**designer:** Editöre dokunmamaya geçti. Alt metin yazılabiliyor, ama Crepe'in `onUpload` kancası yetmez, kendi yükleyicimiz gerekir. Alt metni sonradan değiştirmek ilk sürümde Kaynak'tan olur.

**developer:** Parser'a geçti. Kayıttan sonra adreslerin editörde de değişmesini istedi: yoksa sonraki düzenlemeden sonra Kaynak'ta base64 yeniden görünür.

**product-manager:** Plandan vazgeçti, sıra hikâyede yazılır. "Dosya seç" sonraya kalsın; şartı, Finder'dan kopyalanan dosyanın ⌘V ile yapışması.

| Konu | Sonuç | Oy |
|---|---|---|
| Görseli bulma | Markdown parser'ı, `dependencies`'e taşınır | 4-0 |
| Kayıttan sonra editör | Dokunulmaz; `text` ve `saved` server metnini alır | 3-1 (developer: adresler editörde de değişsin) |
| "Dosya seç" ilk sürümde | Berabere, tur 3'e kaldı | 2-2 |
| Dosya adı | Yalnız içerik hash'i | 4-0 |
| Eskiden kalan geçerli `data:image` | Kayıtta o da dosyaya çıkar | 4-0 |
| Tanınmayan, bozuk ya da SVG `data:` | Olduğu gibi kalır, kayıt sürer | 4-0 |
| Alt metin | Dosya adı; panodan gelende "Ekran görüntüsü" | 3-1 (developer: boş) |
| "Görseli kopyala" (HTML + görsel) | Düz metin boş ya da yalnız dosya adıysa görsel eklenir | 4-0 |
| Yeni plan | Yok, hikâye ve işler yeter | 4-0 |

### Tur 3

Tek soru: "Dosya seç". Moderatörün uzlaşma önerisi: ayrı ve küçük bir üçüncü iş olsun, hikâye onsuz bitmesin.

**architect, designer, developer, product-manager:** kabul (4-0). Ortak şart: yapıştırmayla aynı ekleme fonksiyonunu kullansın, yeni kural getirmesin.

## Sonuç

[[IDEA-017]] kabul edildi.

**Karar verilenler**

- Base64 görseller kayıtta server'da dosyaya çıkar → [[MD-035]]
- Ekleme yolları, yüzeyler, alt metin ve kayıttan sonraki davranış → [[MD-036]]

**Kartlar**

| Kart | Ne |
|---|---|
| [[STORY-016]] | Hikâye, [[FEAT-012]] altında |
| [[JOB-135]] | Server: görselleri `assets/`'e yaz |
| [[JOB-136]] | Editör: yapıştır ve sürükle |
| [[JOB-137]] | Editör: "Dosya seç" |

İşler bu sırayla yapılır. Yeni plan açılmadı, insan kararı gerekmedi.

**Açık kalan**

- Commit'lenen ekran görüntüsü sır taşıyabilir ve git geçmişinde kalır; ilk sürümde uyarı yok.
- product-manager'ın notu: [[PLAN-015]] hâlâ `active`, [[PLAN-016]] … [[PLAN-019]] `planned`, ama işleri bitmiş görünüyor. Bu toplantının konusu değildi, dokunulmadı.

**Doğrulanmadı**

- Bulgular koddan okundu, panel açılmadı. Yalnız architect parser'ı ayrı bir denemede çalıştırdı.
- Finder'dan yapıştırma, "Görseli kopyala", editör içinde görsel sürükleme ve büyük görselde hız: [[JOB-136]]'nın içinde denenecek.
