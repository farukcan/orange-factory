---
title: Görsel editör bileşenini ekle
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[SPEC-005]] onaylanınca başlar. Kurulum [[AD-004]].

## Yapılacaklar

1. `@milkdown/crepe` 7.26.1'i `devDependencies`'e ekle (sürüm sabit).
2. Lazy yüklenen editör bileşeni: gövdeyi alır, "değişti" haberini ve istenince markdown'ı verir. `CrepeBuilder` + code-mirror, list-item, link-tooltip, cursor, image-block, block-edit, toolbar, placeholder, table.
3. Serializer ekleri: `[[ID]]` / `[!NOTE]` text handler'ı, kod bloğunda `meta` ([[SPEC-005]]).
4. Kod bloğu dilleri: `CrepeBuilder` dil listesi getirmiyor; gereken birkaç dili ver, chunk'ı ölç.
5. Tema: `--crepe-*` değişkenlerini panelin token'larına bağla (`--cell`, `--ink`, `--accent`…); kod bloğu `--code-bg`. Metinler `locale` ile TR ve EN.
6. Görsel yolları: `![](/yol)` panelin dosya adresinden gösterilsin, dosyada yol değişmesin (`proxyDomURL`; spike'ta denenmedi). Dış URL'de önizlemenin bugünkü kuralı neyse o. `![](/video.mp4)` ve ses dosyaları da burada denenmeli: spike'ta denenmedi, Crepe'in görsel bloğu bunları resim sanabilir.

**Doğrulama:** fixture testi: `docs/`'taki gövdeler + dipnot, HTML, yorum, kod meta, ref link örnekleri; dokunmadan 0 bayt fark, bir harf ekleyince diğer bloklar aynı. Spike'ta `Editor.enableView(false)` ile node'da, jsdom'suz çalıştı. Build'de giriş bundle'ı büyümüyor.

## Sonuç

Bileşen `web/src/files/visual/`, dışarıya `LazyVisualEditor` (`LazyEditor.tsx`). Henüz hiçbir sayfada kullanılmıyor ([[JOB-079]]). Seçimler [[AD-005]].

- **Round-trip:** `docs/`'taki gövdeler ve 15 örnek dokunulmadan 0 bayt fark; gövde başına en çok 8 blokta tek harf eklenince yalnız o blok değişiyor (`test/visual-editor.test.ts`).
- **Build:** editör chunk'ı 1072 KB / 346 KB gzip, CSS 39 KB. Giriş bundle'ı 730,3 → 730,7 KB (lazy import satırları).
- **Tarayıcıda** (tek dosyalık sayfa, `file://`): açmak ve tıklamak değişiklik saymıyor, geri alınca temiz; TR / EN, açık / koyu tema; video ve ses oynatıcı, proje dışı yol için not; `/` menüsünden video ekleme.
- Typecheck ve build temiz, testler 650/652. Kalan ikisi sandbox'tan (`listen EPERM`, `EMFILE`): merge'den önce sandbox dışında `npm test`.

**[[JOB-079]] için:**
- Baş ve sondaki boş satırları bileşen kendisi ayırıp ekliyor; frontmatter'ı çağıran ayırır.
- `onDirty`, `initial`'a göre haber verir. Kaydettikten sonra editör açık kalacaksa temiz sayılan metin de yenilenmeli.
- ⌘S bileşende yok.

**QA** (Chromium, panelin adres düzeninde gerçek dosyalarla; Playwright isteklere diskten yanıt verdi):
- Düzeltildi: tek başına duran ses dosyası 0 px genişlikteydi, görünmüyordu.
- Düzeltildi: Enter'la bırakılan boş paragraf dosyaya `<br />` yazıyordu, önizleme bunu yazı olarak gösteriyordu. Artık boş satır kalıyor. `<br />` iki yerde bilerek duruyor: boş görev öğesinde (yoksa görev sayılmıyor) ve listeden hemen sonraki boş paragrafta (yoksa iki liste birleşebiliyor).
- Düzeltildi: blok tutamacının `+` düğmesi solda kesiliyordu.
- Round-trip testi artık yalnız metni değil işaretleri, linkleri ve görev kutularını da karşılaştırıyor.
- Geçti: 230 dosyada blok silme, taşıma ve ortadan yazma anlam kaybetmiyor; görsel, video ve ses yükleniyor; 390 px; "Yükle" gizli; geri alma, dil değişimi, açılırken kapatma.

**Açık:** [[JOB-082]] formülde ters bölü kaybı, [[JOB-083]] adres yazılırken dışarı istek ([[JOB-079]]'dan önce), [[JOB-084]] CRLF karışması.

**[[JOB-079]] için ek:** boş paragraf eklemek `onDirty(true)` verir ama metin aynı kalabilir; kaydederken metni `initial` ile karşılaştır.

**Denenmedi:** çalışan panelin kendisi (sandbox port açtırmıyor), Safari ve Firefox, VoiceOver.

- panel: todo → doing · work.start · 2026-12-23 19:16
- panel: review → done · work.merge · 2026-12-23 19:39
