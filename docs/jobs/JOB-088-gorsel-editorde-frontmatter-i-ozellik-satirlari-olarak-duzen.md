---
title: Görsel editörde frontmatter'ı özellik satırları olarak düzenlet
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

**Olan:** Dosyalar'da Önizleme frontmatter'ı kart olarak gösterir, Editör'e geçince kaybolur. Değiştirmek için Kaynak'a geçmek gerekir.

**Olması gereken:** Editör'de gövdenin üstünde, Notion'daki database property'leri gibi, her alan bir satır: solda ad, sağda yerinde düzenlenen değer.

Kart detayının Form sekmesinde ve yeni kart formunda alanlar zaten var; bu iş Dosyalar'ın Editör modu içindir. Agent ve skill dosyalarında Editör modu yok, onlar değişmez.

## Yapılacaklar

1. Özellik satırlarını `FileBody`'nin Editör modunda, `VisualBody`'nin üstünde göster. Milkdown'a yine yalnız gövde verilir ([[MD-026]]).
2. Değer kontrolleri için var olan `web/src/cards/FieldInput.tsx` kullanılır:
   - Dosya bir sınıfın kartıysa şeması ve ilişkileri geçerli: enum seçim, tarih, ilişki kart seçimi. Şemadaki boş alanlar da görünür.
   - Değilse tür değerden çıkarılır: metin, sayı, evet / hayır, liste.
   - Nesneler ve nesne listeleri salt okunur; Kaynak'ta düzenlenir.
3. Özellik ekle (ad ve değer) ve sil. Var olan bir ad ikinci kez eklenemez. Frontmatter'ı olmayan dosyada ilk eklenen özellik bloğu oluşturur.
4. Yazma `shared/markdown.ts`'teki `withFields` ile: yorumlar ve alan sırası korunur.
5. Geçersiz YAML'da ya da alan listesi olmayan frontmatter'da satır yerine hata ve "Kaynak'ta düzelt" görünür; gövde düzenlenebilir kalır.
6. [[STORY-008]]'deki "Frontmatter bayt bayt korunur" ölçütünü "özelliklere dokunulmadıkça" diye daralt; `docs/spec.md`'deki editör bölümünü güncelle.

**Dikkat:** `FileBody.tsx`'teki `VisualFile` baştaki frontmatter'ı açılışta bir kez ayırıp kaydederken geri yazar. Böyle kalırsa gövde düzenlemesi, yapılan özellik değişikliğini ezer.

## Kapsam dışı

Özellik adını değiştirme, sırasını sürükleme, sınıfın şemasını değiştirme.

**Doğrulama:**

- Özellik ve gövde art arda, iki sırayla da düzenlenip ⌘S: ikisi de dosyada. Mod geçişinde de kaybolmuyor.
- Yalnız gövde düzenlenince frontmatter bayt bayt aynı; dokunmadan açmak "kaydedilmemiş" göstermiyor.
- Özellik değişince "kaydedilmemiş" çıkıyor; Geri al ve çakışma uyarısı çalışıyor.
- Kart, sınıfsız `.md`, frontmatter'sız dosya, geçersiz YAML ve gövdesi `---` ile başlayan dosya denendi.
- Klavyeyle kullanılıyor; açık ve koyu temada düzgün.
- Birleştirme mantığı için test; typecheck ve `npm test` temiz.

- panel: todo → doing · work.start · 2026-12-24 02:28

## Sonuç

- Dosyalar'ın Editör modunda gövdenin üstünde özellik satırları var: `web/src/files/PropertyRows.tsx`, `AddProperty.tsx`, `VisualFile.tsx`; birleştirme mantığı `properties.ts`'te (saf, testli).
- **Ezme tuzağı:** `VisualFile` frontmatter'ı artık bir kez ayırıp dondurmuyor; gövde kaydedilirken o anki özelliklerle birleşiyor.
- **Yolda çıktı, ortak kodda düzeltildi:** `withFields` bir listeyi değiştirince yanındaki yorumu siliyor, `[a, b]` yazımını bozuyordu. Kart formunun virgül kutusu da öğesinde virgül olan listeyi bölüyor, sayı listesini metne çeviriyordu; ilki artık salt okunur, ikincisi sayı kalıyor. Kart detayı ve yeni kart formu da bundan etkilenir.
- **Davranış:** yeni özellikte ad ve tür seçilir, değer açılan satıra yazılır. Şema dışı alan boşaltılınca silinmez, boş değer olur; silmek için ×. Son özellik silinince blok da kalkar.
- **Gerçek tarayıcıda denendi** (gerçek arayüz, server yanıtları kayıttan, kaydetme sürüm kontrollü taklitle): özellik ve gövde iki sırayla ⌘S, mod geçişi, Geri al, çakışma, dokunmadan açma, klavyeyle ekleme, kart, sınıfsız `.md`, frontmatter'sız, geçersiz YAML ve `---` ile başlayan dosya; açık ve koyu tema.
- **Kod incelemesinden sonra düzeltildi:** `2024:` gibi metin olmayan adlar siliniyor ve ikilenmiyor; başka alanın YAML alias'ıyla (`*x`) bağlı olduğu alan silinirse satır kalır, hata görünür. Bu ikisi yalnız testle ve typecheck'le doğrulandı, tarayıcı denemesi bundan önceydi.
- **Bilinen sınır:** CRLF dosyada özellik değişince frontmatter LF ile yazılır (`withFields`'in eski davranışı).
- Typecheck temiz. Kalan 2 test hatası sandbox'tan: `port.test` (`listen EPERM`) ve `cards-api` dosya izleme (`EMFILE`).
- **Denenmedi:** canlı server'a kaydetme, Safari ve Firefox. Satırların kendisi için kalıcı test yok, projede DOM test aracı yok.

**QA (2026-12-24): geçti.** Doğrulama maddeleri sağlanıyor; birleştirmeyi durduran bulgu yok.

- **Nasıl:** derlenmiş gerçek arayüz tarayıcıda, server yanıtları kayıttan ve kaydetme taklitle (sandbox port açtırmıyor). Kaydetme ayrıca gerçek server koduna istek verilerek denendi: dosya birebir yazıldı, eski sürümle ikinci kayıt 409 aldı.
- **Geçen:** özellik ve gövde iki sırayla ⌘S; mod geçişi; yalnız gövde; dokunmadan açma; Geri al; çakışma; disk değişince yenileme; bağlantı yokken kayıt (düzenleme kalıyor, sonra kaydediliyor); kayıt sürerken yazma; klavyeyle ekleme, silme, Esc ve odak; 300 alanlı dosya; açık ve koyu tema.
- **Dosyalar:** kart, sınıfsız `.md`, frontmatter'sız, boş, geçersiz YAML, liste olan frontmatter, `---` ile başlayan gövde, CRLF, alias.
- **Eklenen test:** `test/property-rows.test.ts`. Satırlar kartta şemadan (boş alanlar ve ilişki seçimi dahil), başka dosyada değerden gelir. "Satırlar için kalıcı test yok" notu artık geçerli değil; tıklama ve odak hâlâ testsiz.
- **Açılan işler:** [[JOB-107]] sayı ve liste kutusunda çıkılmadan yazılan, dosya diskte değişince sessizce gidiyor; [[JOB-108]] büyük tam sayı başka alan değişince bozuluyor (eski hata); [[JOB-109]] [[JOB-090]] ile birleşince CRLF dosyada iki küçük pürüz.
- **İş açılmadı:** adı sayı olan alan (`2024`) satırlarda en üstte görünür, dosyadaki yeri değişmez. BOM ile başlayan dosyada frontmatter tanınmaz; özellik eklenirse ikinci blok oluşur.
- **Denenmedi:** Safari, Firefox, ekran okuyucu, çalışan panel.
- Main'deki [[JOB-090]] bu dalda yok; ikisi de `shared/markdown.ts`'i değiştiriyor, git çakışmasız birleşiyor.

- panel: review → done · work.merge · 2026-12-24 20:02
