---
title: Kart linkinin üzerine gelince önizleme göster
status: done
created: 2026-12-27
plan: PLAN-021
story: STORY-020
---

Toplantı: [[MTG-011]].

Karar: [[MD-044]].

**Yapılacak**
- `web/src/files/preview/MarkdownPreview.tsx`'teki `Link`'te kart linki için önizleme kutusu: id, başlık, statü, gövdenin ilk satırları.
- 400 ms gecikme, klavye odağı, Esc, imleç kutuya geçebilir. Çift ipucu olmasın diye linkteki `title` kalkar.
- Yükleniyor ve "Kart bulunamadı" halleri. Kutunun içindeki linkler yeni önizleme açmaz.

**Kabul:** [[STORY-020]] ölçütleri (`.md` hariç).

**Doğrulama:** typecheck, testler ve headless deneme (açık ve koyu tema, 1440 ve 390px, TR ve EN).

## Yapılan

Markdown önizlemesindeki kart linki (`[[JOB-1]]`, `#/card/…`) 400 ms hover'da ya da klavye odağında kartı küçük bir kutuda gösterir. Esc, uzaklaşma, sayfa kaydırma ve tıklama kapatır; dokunmatikte açılmaz. Kapsam [[MD-044]], içerik [[AD-038]]. `.md` linkleri [[JOB-169]]'da; kart listelerinde ve görsel editörde önizleme yok.

## Doğrulama

- Typecheck temiz. Yerleşim için `test/peek-place.test.ts` eklendi.
- Açma, kapama, odak ve Esc davranışı gerçek bileşenlerle jsdom'da geçici bir betikle denendi. Görünüm ve modal üstünde durması Chromium'da örnek HTML ile görüldü.
- Sandbox port ve headless Chromium açtırmadığı için gerçek panelde denenmedi.

QA'in gerçek panelde bakması gerekenler: kutunun içinde tekerlekle kaydırma (sonuna gelince kapanmamalı), son linkten sonra Tab, yeni kart dialog'unda Esc'in yalnız önizlemeyi kapatması, koyu tema.

## QA

QA: kaldı

İki küçük eksik var; geri kalan davranış gerçek panelde doğrulandı.

### 1. Gövde yüklenirken "Yükleniyor" yok

- Adımlar: `/api/files/file` yanıtını 3 sn geciktir (ya da yavaş ağ). Kart linkinin üstünde bekle.
- Olan: kutuda yalnız id, statü ve başlık var, altı boş. Gövde sonra birden geliyor, kutu 56 px'ten 320 px'e büyüyor.
- Beklenen: gövde gelene kadar "Yükleniyor…" (Yapılacak: "Yükleniyor … halleri").
- Neden: `CardBody` `data === null` iken `null` döner. "Yükleniyor…" yalnız kart indeksi henüz yokken görünür.

### 2. Olmayan kartta "bulunamadı" yazmıyor

- Adımlar: gövdeye `[[JOB-999]]` yaz, Önizleme'de linkin üstünde bekle.
- Olan: `JOB-999 · yok` (EN: `JOB-999 · missing`).
- Beklenen: "Kart bulunamadı" ([[STORY-020]]: Olmayan kart ya da dosyada "bulunamadı" yazar). Mevcut `linkMissing` metni yeterli sayılacaksa ölçüt ve bu kart güncellensin.

### Geçenler

Gerçek panel, headless Chromium, geçici bir test projesi:

- 400 ms gecikme (250 ms'de kutu yok). id, başlık, statü ve gövde görünüyor. Linkte `title` yok.
- İmleç kutuya geçiyor. Tekerlekle sona kadar kaydırınca kutu açık kalıyor, sayfa kaymıyor. Uzaklaşınca kapanıyor.
- Klavye odağında açılıyor (sayfanın en altındaki, odakla kaydırılan link dahil). Esc kapatıyor. Son linkten sonra Tab `Start` düğmesine gidiyor, kutu durak olmuyor.
- Yeni kart dialog'unda Esc yalnız önizlemeyi kapatıyor, hover ve odak ile denendi.
- Boş gövde, boşluksuz uzun başlık ve uzun kod satırı taşmıyor. Gövde isteği kopunca kutuda `Failed to fetch` yazıyor.
- Dış linkte kutu yok. Tıklama ve sayfa değişimi kutuyu kapatıyor. Dokunmatikte açılmıyor, link çalışıyor.
- 1440 ve 390 px, açık ve koyu tema, TR ve EN.
- Typecheck temiz, `test/peek-place.test.ts` geçiyor. `npm run build` başarılı.
- `npm test`: 1262/1264. Kalan 2 hata (`card-work.test.ts` worktree CLI, `cards-api.test.ts` dosya izleme `EMFILE`) sandbox kaynaklı görünüyor.

`.md` linki ölçütü bu işin dışında ([[JOB-169]]).

### Küçük notlar (kaldı nedeni değil)

- 400 ms dolmadan basılan Esc bekleyen açılışı iptal etmiyor, kutu yine açılıyor.
- Klavyeyle kutunun gövdesi kaydırılamıyor. `aria-describedby` yalnız id, statü ve başlığı okutuyor.

Otomatik test eklenmedi: iki eksik bileşen davranışı, projede DOM test ortamı yok.

- panel: review → doing · work.send_back · 2026-12-27 17:51

## QA düzeltmeleri

- **Yükleniyor:** gövde gelene kadar "Yükleniyor…" yazar. Düzeltme ortak `web/src/cards/CardBody.tsx`'te, karar ve inceleme sayfalarında da görünür. Test: `test/card-body.test.ts`.
- **Bulunamadı:** olmayan kartta "Kart bulunamadı: JOB-999" (EN: "Card not found: JOB-999") yazar. İlişkiler panelindeki "yok" metni aynı kaldı.
- Küçük notlar (bekleyen açılışta Esc, klavyeyle gövde kaydırma) değiştirilmedi.
- Typecheck ve web build temiz. İki düzeltme gerçek panelde denenmedi (sandbox).

## QA (2. tur)

QA: geçti

Önceki iki eksik düzelmiş. Gerçek panelde (geçici test projesi, browseros-neo) doğrulandı.

- Gövde isteği 2,5 sn geciktirildi: kutuda id, statü, başlık ve "Yükleniyor…" / "Loading…" var; gövde sonra geliyor.
- Olmayan kart: "Kart bulunamadı: JOB-999" / "Card not found: JOB-999".
- 390 px koyu ve açık (EN), 1440 px koyu (TR): yükleniyor, yüklü, bulunamadı, Esc ve uzaklaşınca kapanma doğru; kutu pencereden taşmıyor. 1440 px açık (TR): gerçek hover, 200 ms'de kutu yok, sonra açılıyor.
- 390 px ve koyu tema denemelerinde hover, sentetik `pointerover` ile tetiklendi (Neo'nun overlay'i gerçek imleci engelledi).
- Typecheck temiz. Server ve web build başarılı. `npm test`: 1263/1265; kalan 2 hata (`card-work.test.ts` worktree CLI, `cards-api.test.ts` dosya izleme `EMFILE`) 1. turdakilerle aynı, sandbox kaynaklı görünüyor.
- Testler: `test/card-body.test.ts` yükleniyor halini tutuyor. "Bulunamadı" için otomatik test yok (projede DOM test ortamı yok).
- `.md` linki ölçütü bu işin dışında ([[JOB-169]]). Dış link, dokunmatik, imleci kutuya taşıma, dialog içinde Esc 1. turda geçti; bu kod yolları düzeltmeyle değişmedi.

Küçük notlar (kaldı nedeni değil):

- Bir link klavye odağındayken başka linkin üstünde beklenirse iki kutu birden açılıyor; Esc ikisini de kapatıyor.
- 1. turdaki iki not duruyor: bekleyen açılışta Esc, klavyeyle gövde kaydırma.
- Değişiklikler henüz commit edilmemiş (`of/JOB-168` üzerinde çalışma ağacında).

- panel: review → done · work.merge · 2026-12-27 18:19
