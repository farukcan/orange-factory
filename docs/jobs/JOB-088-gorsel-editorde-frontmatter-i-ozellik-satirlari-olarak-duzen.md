---
title: Görsel editörde frontmatter'ı özellik satırları olarak düzenlet
status: todo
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
