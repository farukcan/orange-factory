---
title: Proje içi .md linkinin üzerine gelince önizleme göster
status: done
created: 2026-12-27
plan: PLAN-021
story: STORY-020
---

Toplantı: [[MTG-011]].

Karar: [[MD-044]]. Önce [[JOB-168]]; aynı kutu kullanılır.

**Yapılacak**
- Proje içi `.md` linkinde başlık ve ilk satırlar; içerik var olan dosya ucundan gelir.
- Kart gövdesi önizlemesinde dosya linkleri bugün kapalı; orada davranış değişmez.
- Sır dosyası kuralları ve dosya boyutu sınırı aynen geçerli.

**Kabul:** [[STORY-020]]'nin `.md`, olmayan dosya ve dış link ölçütleri.

**Doğrulama:** typecheck, testler ve headless deneme (açık ve koyu tema, 1440 ve 390px, TR ve EN).

- panel: todo → doing · kanban · 2026-12-27 18:29

## Yapılan

Dosyalar'daki markdown önizlemesinde proje içi `.md` linki, 400 ms hover'da ya da klavye odağında kutuda yolu, başlığı ve gövdeyi gösterir ([[AD-039]]). İçerik `/api/files/file`'dan gelir; olmayan dosyada "Dosya bulunamadı: …", sır dosyasında sunucunun reddi, 2 MB üstünde var olan uyarı yazar. Hover davranışı `PeekLink.tsx`'e taşındı; kart ve dosya önizlemesi onu kullanır. Değişiklik `of/JOB-169` çalışma ağacında, commit edilmedi.

## Doğrulama

- Typecheck temiz. `test/peek-doc.test.ts` eklendi. `npm test`: 1411/1412; kalan hata `cards-api.test.ts` dosya izleme `EMFILE` (sandbox).
- Gerçek panelde (geçici proje, headless Playwright): `.md`, frontmatter başlığı, olmayan dosya, `.env.md`, dış link, `.js` linki, odak, Esc, kutuya geçip kaydırma, uzaklaşma, tıklayınca dosyanın açılması, kart önizlemesi.
- Açık ve koyu tema, 1440 ve 390px, TR ve EN.
- Dokunmatik denenmedi (kod yolu [[JOB-168]] ile aynı).

Not: önizleme dosyadaki uzak görselleri de yükler (dosyayı açmakla aynı).


## QA

QA: kaldı

Kabul ölçütleri normal boyutlu dosyalarda karşılanıyor. Büyük dosyada hover paneli kilitliyor.

### 1. Büyük `.md` linkinin üstünde beklemek paneli saniyelerce donduruyor

- Adımlar: 500 KB ya da 1,7 MB'lık (2 MB sınırının altında) bir `.md` koy, Dosyalar'daki önizlemede linkinin üstünde bekle.
- Olan: sayfa kilitleniyor; Esc, tıklama, kaydırma işlemiyor. Ölçülen en uzun blok: 500 KB'ta 6,4 sn, 200 KB'ta 3,1 sn (kod bloğu ve tablo ağırlıklı deneme dosyaları). 1,7 MB'lık listede kutu yaklaşık 22 sn sonra okunabildi. Yanlışlıkla hover yetiyor.
- Beklenen: kutu hemen açılır, sayfa donmaz. [[STORY-020]] "başlık ve ilk satırlar" istiyor.
- Neden: `FileRefLink.tsx` gövdenin tamamını render ediyor ([[AD-039]]). Kutuya yalnız ilk N satırı vermek yeter; yarım kalan code fence markdown'ı bozmuyor. Dosya boyutu sınırı yine geçerli.
- Projenin `docs/spec.md`'si (65 KB) 0,2–0,5 sn blok yapıyor.

### 2. Başlığın hemen altındaki `---` gövdeyi frontmatter sanıyor (küçük)

- Adımlar: `# Ayraçlı\n---\nnot: bu satır kaybolmamalı\n---\nson\n` içerikli dosyanın linkinde bekle.
- Olan: kutuda "FRONTMATTER · 1 ALAN" kartı çıkıyor.
- Beklenen: dosyanın kendi önizlemesindeki gibi normal markdown.
- Neden: `peekDoc` baştaki H1'i kesiyor, kalan gövde `---` ile başlıyor, `MarkdownPreview` onu yeniden `splitMarkdown`'dan geçiriyor. Frontmatter'ın hemen ardından `---` gelen dosyada da aynı yol işler (koddan; denenmedi). Düzeltirken `test/peek-doc.test.ts`'e bu durum eklenmeli.

### Geçenler

Gerçek panel (geçici proje, browseros-neo). Hover sentetik `pointerover` ile tetiklendi: Neo'nun overlay'i gerçek imleci engelliyor.

- 150 ms'de kutu yok, sonra yol, başlık, gövde. Başlık: frontmatter `title`, H1, dosya adı.
- Boş dosya, bozuk frontmatter, boşluk/`#`/büyük `.MD` uzantılı yol, 2 MB üstü, binary, klasör adı `x.md`: kutu doğru ya da açık hata.
- Olmayan dosya: "Dosya bulunamadı" / "File not found". `.env.md` ve proje dışı yol: sunucunun reddi, içerik yok.
- Dış link ve `.js` linki: kutu yok, istek yok.
- Klavye odağı açıyor, `aria-describedby` bağlanıyor, Esc kapatıyor. Kutuya geçince kapanmıyor, ayrılınca kapanıyor. Tıklama dosyayı açıyor.
- Yavaş istekte "Yükleniyor…", kopan istekte "Failed to fetch". Touch `pointerType` ile açılmıyor (gerçek dokunmatik cihaz denenmedi).
- 1440 ve 390px, açık ve koyu, TR ve EN: kutu pencereden taşmıyor.
- Kart gövdesi önizlemesinde dosya linkleri hâlâ kapalı (koddan: `onOpen={null}`).
- Typecheck temiz. `npm test`: 1411/1412; kalan `cards-api.test.ts` `EMFILE` (sandbox). Web build `--configLoader runner` ile.

Küçük notlar (kaldı nedeni değil):

- Hover, hedef dosyadaki uzak görseli istiyor (dosyayı açmakla aynı). [[MD-044]] "panel dışarıya istek atmaz" derken dış linki kastediyor; insan bunu da istemiyorsa ayrı karar.
- [[JOB-168]]'den süren: odak + başka linkte hover iki kutu açıyor; bekleyen açılışta Esc işlemiyor.

Yeni otomatik test eklenmedi: iki sorunun düzeltmesi henüz yok. Değişiklik commit edilmemiş (`of/JOB-169` çalışma ağacında).

- panel: review → doing · work.send_back · 2026-12-27 19:00

## QA düzeltmeleri

- **Donma:** kutu gövdenin ilk 30 satırını, en çok 4000 karakterini render eder (`peek-doc.ts`).
- **`---`:** kutuya verilen gövde bir satır sonuyla başlar, frontmatter olarak yeniden ayrılmaz.
- `test/peek-doc.test.ts`: iki durum eklendi (H1 ve frontmatter ardından `---`, uzun dosya ve uzun satır).
- Gerçek panelde (headless Playwright, 1440px): 1,7 MB'lık iki dosyada (kod ve tablo ağırlıklı; tek satır) hover'da 50 ms üstü blok ölçülmedi; `---` dosyasında frontmatter kartı çıkmıyor.
- Typecheck temiz. `npm test`: 1412/1414; kalan 2 hata (`card-work.test.ts` worktree CLI, `cards-api.test.ts` `EMFILE`) sandbox.
- Aynı `---` yolu kart gövdesinde (`CardBody.tsx`) eskiden beri var; bu işte değiştirilmedi.


## QA (2. tur)

QA: geçti

İlk turdaki iki sorun giderilmiş, kabul ölçütleri karşılanıyor.

- Donma: 1,6 MB'lık iki dosyada (kod ve tablo ağırlıklı; tek satır) hover'da en uzun blok 166 ms.
- `---`: H1 ve frontmatter ardından gelen `---` ile başlayan gövdede frontmatter kartı çıkmıyor.
- Olmayan dosya "File not found", `.env.md` sunucunun reddi, dış linkte kutu yok.
- Klavye odağı açıyor, `aria-describedby` bağlanıyor, Esc kapatıyor.
- Ortak `PeekLink`'e taşınan kart linki önizlemesi çalışıyor (inert, içinde link yok).
- Typecheck temiz. `npm test`: 1412/1414; kalan 2 hata (`card-work.test.ts` worktree CLI, `cards-api.test.ts` `EMFILE`) sandbox.
- Gerçek panel 1440px, EN, sentetik `pointerover` (browseros-neo). Tema, 390px ve TR ilk turda denendi, stiller o turdan sonra değişmedi.

Küçük not (kaldı nedeni değil): 30. satırda kesilen mermaid bloğu, denenen flowchart'ta, uyarısız eksik diyagram çiziyor (20 oktan ilk 7'si). Kesik hali parse edilmeyen diyagramda kutu mermaid hatasını gösterir (koddan; denenmedi).

Yeni test eklenmedi: iki düzeltmenin testi `test/peek-doc.test.ts`'te var. Değişiklik commit edilmemiş (`of/JOB-169` çalışma ağacında).

- panel: review → done · work.merge · 2026-12-27 19:06
