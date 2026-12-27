---
title: Görsel tasarım UI/UX
status: done
created: 2026-12-27
participants:
  - product-manager
  - designer
  - developer
max_rounds: 3
session: a424b269-fbb1-4ca5-905d-f1aa00b8f3fa
---

Projenin mevcut görünüşü neobrowserden ekran görüntüleri ile incelenmeli. nerelere görsel düzenleme, polishing, ikon, kısayol gerekli karar verin.

**Hazırlık (moderatör):** çalışan panelin 21 ekranı BrowserOS neo ile çekildi: koyu temada 1440px'te tüm ana sayfalar, açık temada üç, 390px'te üç ekran. Üçü burada:

![İşler kanban'ı](/docs/assets/mtg-010-koyu-isler-kanban.png)

![İnsan kararı kartı](/docs/assets/mtg-010-koyu-kart-hd.png)

![390px'te kanban](/docs/assets/mtg-010-dar-kanban.png)

## Tutanak

### Tur 1

Moderatörün hatası: görüntüler ortak klasöre kopyalanmadı, katılımcılar bu turu yalnız koda bakarak yaptı. Developer'a moderatörün görüntülerde gördüğü sorunların listesi verilmişti.

**product-manager:** sidebar sıkılaşsın, canlı oturumlar görünür olsun; tabloda statü rozeti ve "son değişen üstte" sırası; kanban sütununda ilk 20 kart + "Tümünü göster"; favicon ve sekme başlığı; kısayolda önce ipucu, sonra `/` ve `?`. ⌘K paleti, yeni tema ve yeni kütüphane kapsam dışı. "Görüntüde gösterilemeyen sorun kart olmasın."

**designer:** görsel dil kalsın. Önce erişilebilirlik: açık temada turuncu üstündeki beyaz yazı yaklaşık 3,4:1 (AA altında), canlı oturum noktası durumu yalnız renkle söylüyor, menüde `aria-current` yok, ortak odak halkası yok. Numaralı menüye ikon gerekmez; `+`, arama, ek ve git düğmelerine gerekir. Tek yeni kısayol ⌘K paleti olsun; tek tuşlu kısayol WCAG 2.1.4 yüzünden kapatma ayarı ister.

**developer:** sorunların nedenini kodda gösterdi, çoğu küçük CSS işi. Menü ikonu ucuz, `lucide-react` zaten var. Kısayolda tek listener: `1…9, 0` sayfalar, `/` arama. ⌘K paleti yapılmasın. 390px'te Genel bakış'ın taşma nedeni ölçülmeden düzeltme yazılmasın.

**Uzlaşma:** görsel dil korunur, yeni kütüphane yok, tablo sırası ve sidebar sıkılığı. **Ayrılık:** kısayolun biçimi, numaralı menüde ikon, kanban'ın uzun sütunu, 390px menüsü.

### Tur 2

Katılımcılar 21 görüntüye baktı ve 16 maddeye oy verdi.

**product-manager:** statü rozeti ve menü ikonu önerisini geri çekti. Yeni bulgular: Akış'ta "ACTİVE" ve "DİSCARD" yanlış büyük harf; bitmiş kartta en baskın düğme "Başlat"; Oturumlar'da süzgeç gereksiz bir satır.

**designer:** turuncu üstündeki yazı için insan kararı istemekten vazgeçti, koyu tema zaten koyu yazı kullanıyor. Yeni bulgular: açık temada pasif "Kaydet" okunmuyor; şablon güncellemeleri asıl listeyi aşağı itiyor; formda ham şema anahtarları var.

**developer:** menü ikonu önerisini geri çekti. Oturum adının ve oturum sayfası yüksekliğinin kodda nereden geldiğini gösterdi. Dar ekran taşması için şüphelisini yazdı, ölçmedi.

| Konu | Sonuç | Oy |
|---|---|---|
| Kısayol | `/` ve `?`, kapatma anahtarıyla | Üç ayrı oy; ortak payda (designer ⌘K, product-manager bu, developer ayrıca rakamlar) |
| Numaralı menüde ikon | Yok | 3-0 |
| Kanban uzun sütun | İlk 20 + "Tümünü göster" | 2-1 (developer: sütun içi kaydırma) |
| Boş sütun daralsın | Hayır | 2-1 (developer: evet) |
| 390px "Menü" düğmesi | Evet | 3-0 |
| Tablo: son değişen üstte, tek satır | Evet | 3-0 |
| Tabloda statü rozeti | Hayır | 2-1 (designer: evet) |
| Oturum adı karttan | Evet | 3-0 |
| Satırlarda turuncu düğme olmasın | Evet | 3-0 |
| `options` ham JSON olmasın | Evet | 3-0 |
| Erişilebilirlik tek iş | Evet | 3-0 |
| Turuncu üstünde koyu yazı | Toplantı karar verir | 3-0 |
| İkonlar | Ekle, ara, ek, sil | `+` 3-0, ötekiler 2-1 (designer: hayır) |
| Favicon ve sekme başlığı | Evet | 3-0 |
| Oturum sayfası tek kaydırma | Evet | 3-0 |
| Akış 1440px'e sığsın, Git uyarısı uyarı renginde | Evet | 3-0 |
| Tek plan | Evet | 3-0 |

Üçüncü tura gerek kalmadı.

## Sonuç

**Karar verilenler**

- Kısayollar → [[MD-037]]
- Görsel dil, ikon, düğme ve kontrast kuralları → [[MD-038]]
- Kart ve oturum listeleri → [[MD-039]]
- Sayfa düzeni ve dar ekran → [[MD-040]]

**İşler** (plan: [[PLAN-020]])

| Alan | Kartlar |
|---|---|
| Görsel düzenleme | [[JOB-145]], [[JOB-146]], [[JOB-147]], [[JOB-148]], [[JOB-149]], [[JOB-151]], [[JOB-153]] |
| Polishing | [[JOB-150]], [[JOB-152]], [[JOB-154]] |
| İkon | [[JOB-156]] |
| Kısayol | [[STORY-017]], [[JOB-155]] |

**Açık kalan**

- ⌘K paleti → [[IDEA-018]]
- Şema anahtarı yerine okunur etiket → [[IDEA-019]]

İnsan kararı gerekmedi. Turuncu üstündeki yazının koyulaşması marka görünümüne dokunur; istenmezse [[MD-038]] kartına itiraz edilebilir.

**Doğrulanmadı**

- Hover ve odak halleri, İngilizce arayüz, 390px'te kart sayfası, tablo ve Git'e bakılmadı.
- Sütun genişliği hesap; 390px taşmasının nedeni ölçülmedi. İkisi de ilgili işin adımı.

**Toplantıdan sonra (2026-12-27):** insan menüde numara yerine ikon istedi. [[MD-038]] yerine [[MD-041]] geçti; iş: [[JOB-159]].
