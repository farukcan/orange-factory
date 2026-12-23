---
title: Yeni storyler
status: done
created: 2026-12-23
participants:
  - architect
  - designer
  - developer
  - product-manager
max_rounds: 3
session: 74b9995b-c5d7-4504-8f4a-4132bca8e2dd
---

tododa şuan açık 3 yeni story var. bunların hakkında ekipte toplantı yapın ve storyleri detaylandırın, kararlarını alın. kritik yerlerde insan kararı, gerekli yerlerdi toplantı kararı alabilirsiniz. amaç bu storyleri işleyip geliştirilebilir hale getirmek.


## Tutanak

### Tur 1

**architect:** 007 → 006 → 008 spike → 008 önerdi. `NewCardRequest` alanları ve gövdeyi de almalı; id, slug, `created` ve kilit server'da kalmalı; CLI değişmemeli. Formda `FieldInput` kullanılsın, `CardForm` modala taşınmasın. Rollü sınıflarda (AD/MD/HD/MTG) yalnız zorunlu alanlar sorulsun; eksik kart bugünkü gibi "geçersiz" açılabilsin. 006 için `?new=1`. 008: repodaki remark serializer'ıyla (Milkdown'la değil) 209 gövdeyi çevirdi, `[[ID]]` linklerinin `\[\[ID]]` olduğunu buldu; backlink'ler hatasız kaybolur. Milkdown yarım günlük spike'ı geçmeden planlanmasın.

**designer:** `+`, linkin içinde değil kardeşi olan bir buton olmalı; sabit sütunda durmalı, hover'da ve klavye odağında, dokunmatikte her zaman görünmeli. Toplantılar'da `+` "Toplantı başlat"ı açsın. Form: başlık, zorunlular, isteğe bağlılar, gövde; zorunlu alan boşsa oluşturma engellensin, dolu form kapanırken onay istensin. HD `options` için satır düzenleyici istedi. Editör: Önizleme varsayılan kalsın, son seçim hatırlansın, otomatik kayıt olmasın; slash menü ve seçim araç çubuğu ilk sürümde, blok sürükleme sonra. Agent/skill dosyaları ilk sürümün dışında.

**developer:** 006 bir, 007 iki, 008 üç JOB. `+` için route değişikliği istemedi: Sidebar mevcut dialog'u kendisi açsın. `CardForm` prop'ları daraltılıp modalda kullanılsın. Sıra 006 → 008 → 007, yoksa gövde alanı iki kez yapılır. Milkdown 7.26.1'i repo dışında denedi (commonmark + gfm, 164 gövde): baş/son newline sayılmazsa 65'i aynı; `[[ID]]` 97 dosyada bozuluyor; bu düzeltilince 148/164 aynı. Kalan 16 fark: `~` ve `@` escape, liste öncesi boş satır, tablo hizası. esbuild ölçümü: kit 153 KB gzip (menüsüz), crepe toplam 1,05 MB gzip, giriş chunk'ı 485 KB.

**product-manager:** Tek plan (M12), sıra 006 → 007 → 008, iki yeni FEAT; 008 için kısa bir spec. 007'nin gövdesi mevcut Kaynak/Önizleme ile çıksın. Toplantılar'da `+` sayfanın birincil düğmesini ("Yeni kart") açsın. Formda doldurulabilen zorunlu alan eksikse engellensin, doldurulamayan (`options`) engellemesin. Kabul ölçütü taslaklarını verdi. Görsel editörün markdown yazımını normalize etmesi insan kararı olabilir.

**Uzlaşma:** 008 round-trip korumasına bağlı, Milkdown lazy yüklenir, frontmatter editöre girmez, Önizleme varsayılan kalır, form dolu iken kapatma onay ister, `+` linkin kardeşidir. **Ayrılık:** sıra, `+`'nın modalı açma yolu, Toplantılar'daki `+`, zorunlu alan engeli, rollü sınıfların alanları ve `options`, `CardForm`/`FieldInput`, kit/crepe, insan kararının zamanı.

### Tur 2

Ayrılık noktaları oylandı.

**architect:** sırada ve zorunlu alanda fikrini değiştirdi. `CardForm`'un gövde bölümünün ortak bileşene ayrılmasını önerdi. Crepe'i spike doğrulasın dedi, 1 MB sınırını geri çekti. `replaceState`'in `hashchange` üretmediğini, router'a helper gerektiğini söyledi.

**designer:** HD `options` satır düzenleyicisinden ve "her zorunlu alan engeller" görüşünden vazgeçti. Paketi spike seçsin dedi: menüler klavye ve ekran okuyucuyla kullanılabilmeli. Dialog kapanınca odağın `+`'ya dönmesini ölçüt olarak ekledi.

**developer:** sırada ve `?new=1`'de fikrini değiştirdi. `CardForm`'un prop'ları daraltılıp modalda kullanılması görüşünde kaldı. Nesne listesi hatasının 007'yi beklemeden düzeltilmesini istedi.

**product-manager:** Toplantılar'daki `+` için fikrini değiştirdi. Yazım biçimi sorusunun insana şimdi sorulmasını istedi, çünkü cevap spike'ın ölçütünü de belirler.

| Konu | Sonuç | Oy |
|---|---|---|
| Sıra | 006 → 007 → 008 | 4-0 |
| `+` nasıl açar | `?new=1` | 4-0 |
| Toplantılar'daki `+` | Toplantı başlat | 4-0 |
| Boş zorunlu alan | Doldurulabilen engeller, doldurulamayan engellemez | 4-0 |
| Rollü sınıfın alanları | Yalnız zorunlular | 4-0 |
| Form kodu | `FieldInput` doğrudan | 3-1 (developer) |
| Paket | Crepe, spike şartıyla | 3-1 (designer: spike seçsin) |
| İnsan kararının zamanı | Spike'tan sonra | 3-1 (product-manager: şimdi) |

Üçüncü tura gerek kalmadı.

## Sonuç

**Karar verilenler**

- Sıra ve tek plan → [[MD-023]]
- Sidebar'daki `+` → [[MD-024]]
- Oluşturma formu ve isteği → [[MD-025]]
- Görsel editör ve spike → [[MD-026]]

**Açık (insan kararı)**

- Görsel editör markdown'ın yazım biçimini değiştirebilir mi → [[HD-012]]. Çoğunluk spike'tan sonra sormak istedi; moderatör kartı şimdi açtı, çünkü insana kalan soru kartta durmalı ve hiçbir işi bekletmiyor. Spike gerçek diff örneklerini karta ekleyecek.

**Açılan işler:** [[PLAN-016]], [[FEAT-011]], [[FEAT-012]]; [[JOB-068]], [[JOB-069]], [[JOB-070]], [[JOB-071]], [[JOB-072]]. Hikâyeler detaylandırıldı: [[STORY-006]], [[STORY-007]], [[STORY-008]].

**Doğrulanmadı**

- Crepe hiç denenmedi; ölçümler Milkdown `kit` (developer) ve remark (architect) ile yapıldı.
- Nesne listesi hatası moderatör dahil koddan okundu, çalıştırılarak üretilmedi.
- Panel açılmadı; Monaco ve Crepe menülerinin `<dialog>` içindeki davranışı bilinmiyor.
- [[PLAN-015]] hâlâ `active`; [[PLAN-016]] başlamadan kapatılmalı.
