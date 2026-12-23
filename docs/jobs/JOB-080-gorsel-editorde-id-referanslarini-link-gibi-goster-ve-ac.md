---
title: Görsel editörde [[ID]] referanslarını link gibi göster ve aç
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-077]]'den sonra. Kurallar [[SPEC-005]] "Referans ve mermaid".

## Yapılacaklar

1. Düz metindeki `[[ID]]`'yi link gibi boya. Yalnız görünüm (ProseMirror decoration): belge ve markdown değişmez. Eşleşme `shared/cards.ts`'teki `WIKI_LINK` ile; kod içindekiler link olmaz.
2. Tek tık imleci koyar, metin düzenlenir. Çift tık ya da ⌘/Ctrl+tık kartı açar (`#/card/ID`).
3. Klavye: imleç `[[ID]]` içindeyken ⌘/Ctrl+Enter kartı açar.
4. Üstüne gelince ipucu nasıl açılacağını yazar (TR / EN).
5. Kaydedilmemiş düzenleme varsa açmadan önce bugünkü ayrılma uyarısı çıkar.

**Doğrulama:** eşleşme için test; round-trip fixture testi aynı geçiyor; tarayıcıda dört yol: tek tık düzenler, çift tık, ⌘+tık ve ⌘+Enter açar. Yeni kart formunda dolu formdan açınca uyarı çıkıyor.

**Kapsam dışı:** `[[` yazınca kart önerme.

## Sonuç

`web/src/files/visual/card-links.ts`: yalnız decoration, belge değişmiyor. Tablo hücresinde tek tık artık imleci koyuyor ([[AD-008]]).

- **Testler:** hangi `[[ID]]`'lerin link olduğu, imlecin içeride / kenarda olması; round-trip testi aynı geçiyor. Typecheck ve build temiz. Tam koşu 653/655: kalan ikisi sandbox'tan (`listen EPERM`, `EMFILE`). Son küçük düzeltmeden sonra yalnız editör testleri yeniden koştu (427/427).
- **Tarayıcıda** (tek dosyalık deneme sayfası): başlık, paragraf, tablo ve görev öğesinde tek tık düzenliyor; çift tık, ⌘+tık ve ⌘+Enter açıyor. Satır sonunda bölünen link de açılıyor, linkin yanındaki boşluk açmıyor. İpucu dil değişince değişiyor.
- **Ayrılma uyarısı:** `?new=1` ile açılan deneme formunda uyarı çıkıyor; reddedince form ve metin duruyor, kabul edince kart açılıyor.
- ⌘/Ctrl+Enter imleç tam içerideyken açar; kenarda eski işi kalır (tablodan çıkma).
- Mac'te Ctrl+tık sağ tık sayılır, kart açmaz.

**QA** (Chromium, geçici kopyada [[JOB-079]] ile birleştirilmiş gerçek panel; API cevapları sabit veri):
- Düzeltildi: gövde başlıkla başlıyorsa metin, tıklanınca ya da seçilince 21px kayıyordu. Çift tıkın ikinci basışı üst satıra düşüyor, kart açılmıyordu. Neden: editörün çizdiği imleç `:first-child` sayılıyor, ilk başlığın üst boşluğu açılıp kapanıyordu ([[JOB-077]]'den kalma). `visual-editor.css`'te kural artık ilk gerçek bloğa bakıyor. Otomatik testi yok: projede tarayıcı testi altyapısı yok.
- Geçti: başlık, paragraf, kalın, yan yana iki link, tablo, görev ve olmayan kartta dört yol; linkin kenarları ve yanındaki boşluk; TR / EN ipucu; bakmak "kaydedilmemiş" göstermiyor.
- Geçti: ayrılma uyarısı gerçek yeni kart formunda (`?new=1` ve düğmeyle) çift tık, ⌘+tık ve ⌘+Enter'da, kart detayında çift tıkta. Reddedince metin duruyor, kabul edince kart açılıyor (kabul yalnız formda, çift tıkla denendi).
- Ctrl+tık ve Ctrl+Enter yalnız Windows taklidiyle denendi. Gerçek Windows / Linux, Firefox ve Safari denenmedi.

**QA, birleşik hal** (dal [[JOB-078]]'i içeriyor; `main`'deki [[JOB-079]] ve [[JOB-081]] geçici kopyada birleştirildi, dala dokunulmadı):
- Dalın kendisi: typecheck ve build temiz, 657/659; kalan ikisi sandbox (`listen EPERM`, `EMFILE`).
- `main` ile: typecheck ve build temiz, 661/664. İkisi aynı sandbox hatası; `card-work` testi tam koşuda bir kez düştü, tek başına 9/9 geçti.
- Tarayıcıda 078 + 080 + 081 (deneme sayfası): başlık, paragraf, tablo ve görevde dört yol geçti; mermaid diyagramı çiziliyor, içindeki `[[ID]]` link olmuyor, çift tık kart açmıyor.
- 079'un `main`'deki son haliyle tarayıcı ve ayrılma uyarısı yeniden denenmedi (sandbox port açtırmıyor).

**Birleştirirken** (`main` = acf4deb): iki dosyada küçük çakışma var; ikisinde de iki taraf birden kalır.
- `builder.ts`: imzada hem `mermaidFailed` hem `cardLinks`; `.use` sırası `mermaidView`, `mediaViews`, `cardLinksPlugin`.
- `visual-editor.test.ts`: `visualBuilder` çağrısında hem `mermaidFailed: String` hem `cardLinks`.
- Ana klasörün `node_modules`'ında `@milkdown` yok; birleştirdikten sonra `npm install` gerekir.

**Birleştirildi** (`e511743`, dal artık `main` acf4deb'i içeriyor): çakışmalar yukarıdaki gibi çözüldü.
- Typecheck ve build temiz, 662/664; kalan ikisi sandbox (`listen EPERM`, `EMFILE`).
- [[JOB-079]]'un son haliyle ayrılma uyarısı denendi (deneme sayfasında gerçek `NewCardDialog`, `?new=1`, Editör modu): çift tık, ⌘+tık ve ⌘+Enter uyarıyı çıkarıyor. Reddedince metin duruyor, kabul edince kart açılıyor (kabul yalnız çift tıkla denendi).

**QA, son kontrol** (dal `e511743`, `main` acf4deb'i içeriyor): kod değişmedi. Typecheck ve build temiz, editör testleri 427/427. 14 tam koşunun 12'sinde 662/664 (kalan ikisi aynı sandbox hatası), 2'sinde 659/664: fazladan düşen 3 test `auto-start` testindeki yarıştan, bu işle ilgisi yok ([[JOB-086]]). Tarayıcı bu turda yeniden denenmedi.

- panel: todo → doing · work.start · 2026-12-23 19:40
- panel: doing → review · work.review · 2026-12-23 20:56
- panel: review → doing · work.send_back · 2026-12-23 21:04
- panel: doing → review · work.review · 2026-12-23 21:05
- panel: review → doing · work.send_back · 2026-12-23 21:18
- panel: doing → review · work.review · 2026-12-23 21:19
- panel: review → done · work.merge · 2026-12-23 21:26
