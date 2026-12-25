---
title: Dar ekranda Dosyalar sayfasını ve kart detayını tek sütuna indir
status: done
created: 2026-12-25
---

[[JOB-115]] QA'sında görüldü; o işten önce de vardı.

## Sorun

`web/src/styles/files.css`'teki `.file-browser` her genişlikte `300px` + kalan sütundur.

**Adımlar:** pencereyi 700×600 yap → Dosyalar → uzun satırlı bir `.md` aç → Kaynak.

**Olan:** editör yaklaşık 73px; satırlar birkaç harfte bir kırılıyor (50 KB'lık dosyada sayfa 900.000px'i geçti), düğmeler kesiliyor, yatay kaydırma çıkıyor.

**Olması gereken:** dar ekranda dosya listesi üstte, dosya altta tam genişlikte. Kart detayının iki sütunu da aynı: 390px'te gövdeye yaklaşık 90px kalıyor ([[JOB-114]] sonucu; bu QA'da yeniden ölçülmedi).

`.file-side` artık yapışkan ([[JOB-115]]): tek sütunda yapışkanlık kaldırılmalı, yoksa dosyanın üstünü örter.

## Doğrulama

Headless tarayıcıda 390px ve 700px'te Dosyalar ve kart detayı; yatay kaydırma yok, editör tam genişlikte.

- panel: todo → doing · work.start · 2026-12-25 21:44

## Sonuç

- 1100px ve altında Dosyalar ve kart detayı tek sütun (inceleme sayfasıyla aynı genişlik). Dosya listesi üstte, yapışkan değil, en çok `36vh`; açılan dosya altında görünür.
- 390px'te asıl darlık sidebar'dandı: sayfaya 79px kalıyordu. 760px ve altında sidebar üste geçti, bütün sayfalarda ([[AD-027]]).

**Ölçüm** (kaynak modunda editör genişliği; pencere yüksekliği 700px):

| Pencere | Önce: Dosyalar / kart | Şimdi: Dosyalar / kart |
|---|---|---|
| 390 | 2 / 2 | 343 / 343 |
| 700 | 75 / 75 | 653 / 653 |
| 1000 | ölçülmedi | 689 / 689 |
| 1280 | ölçülmedi | 655 / 655 (iki sütun, liste yapışkan) |

**Doğrulama:** gerçek panel, atılabilir kopya proje, BrowserOS neo (Chromium). Dört genişlikte de Dosyalar ve kart detayında yatay kaydırma yok. 390 ve 700px'te kart Ham sekmesi ve içerik aramasından satıra gitme denendi. Typecheck temiz, testler 948/949; kalan `cards-api` (sandbox: `EMFILE`). Yeni test yok: yalnız CSS, projede tarayıcı testi düzeni yok.

**İnceleyen için:**

- Değişiklik commit'lenmedi.
- Tek sütunda kartın yan bölümü (çalışma, bağlantılar, sil) gövdenin altında; uzun kartta sayfanın sonuna kadar kaymak gerekir.
- 390px'te Git (30px) ve Kullanım (133px) sayfaları hâlâ yatay taşıyor; bu işin kapsamında değildi.
- Oturum sayfası 760px altında açılıp denenmedi: yüksekliği sidebar'ı hesaba katmıyor, sayfa fazladan kayabilir.
- **Denenmedi:** Safari, Firefox, dokunmatik.

## QA

QA: kaldı

Ölçütlerin ölçülen kısmı tutuyor: 320, 390, 700, 760, 761, 1100px'te Dosyalar ve kart detayı (Ham sekmesi 390px'te) yatay kaymıyor, tek sütun, editör tam genişlikte; liste yapışkan değil; 1101px'te iki sütun. Boş dosya, 3000 harflik tek kelime, 30 sütunlu tablo, 180 harflik dosya adı, 240 dosyalık ağaç taşırmadı. Kaynak modunda kaydırınca dosya düğmeleri üstte kalıyor. Aşağıdakiler kalıyor.

### 1. Dar ekranda içerik aramasından satıra gidince satır ekranda görünmüyor

**Adımlar:** 390×844 → Dosyalar → İçerik → 3000 satırlık `code.ts` içinde `// l` ara → bir sonuca tıkla.

**Olan:** sayfa bir kez kayıyor (scrollY 424), seçili satır `top` 942px'te, ekran 844px. 700×600: 682 / 600. 1100×500: 503 / 500. 1000×700 (648) ve 1280×400 (368) görünüyor. Üç bekleme ve tekrar denemede aynı. Ölçümlerde sayfanın üstünde sandbox'ın `EMFILE` uyarı kutusu vardı.

**Olması gereken:** seçili satır ekranın içinde. Tek sütunda editör ekranın aşağısında başladığı için ortaya çıkıyor; kök neden incelenmedi (`files/page-scroll.ts` `centreLine`, `files/grow-editor.ts` `scrollPageAlong` bakılacak yerler).

### 2. 760px ve altında dosyaya tıklayınca görünen hiçbir şey değişmiyor

**Adımlar:** 390×844 → Dosyalar → listeden `long.md`'ye tıkla.

**Olan:** dosya ekranın altında açılıyor, sayfa kaymıyor. Dosyanın üst kenarı (uyarı kutusu çıkarılınca): 320×640'ta 684px, 390×844'te 831px, 700×600'de 656px, 760×800'de 800px. Sidebar (`36vh`) + başlık + liste (`36vh`) ekranı dolduruyor.

**Olması gereken:** "Sonuç"taki ve `files.css` yorumundaki "açılan dosya altında görünür" sözü: dosyanın başı görünür (sayfa dosyaya kayar ya da liste/sidebar kısalır).

### 3. Boş durum yazısı tek sütunda yanlış yön gösteriyor

**Adımlar:** 700px → Dosyalar, dosya seçmeden.

**Olan:** "Soldan bir dosya seç" / "Pick a file on the left"; liste üstte.

**Olması gereken:** yönsüz metin ("Bir dosya seç"; `i18n/tr.ts`, `en.ts` `pickFile`).

### Not (kalma nedeni değil)

- Oturum sayfası ([[AD-027]]): 390×844'te mesaj kutusu ekranın altında (top 897), sayfa kayarak ulaşılıyor; yatay taşma yok.
- Kapsam dışı yatay taşmalar: [[JOB-129]].
- Typecheck ve build temiz; testler 948/949, kalan `cards-api` (`EMFILE`, sandbox). Otomatik test eklenmedi: hatalar yerleşim ölçümü ister, projede tarayıcı testi düzeni yok.
- **Denenmedi:** Safari, Firefox, dokunmatik, gerçek telefon.

- panel: review → doing · work.send_back · 2026-12-25 22:02

## QA (ikinci tur, bağımsız doğrulama)

QA: kaldı

Kod ilk turdan beri değişmemiş (diff 21:52); üç bulgu açık:

1. **Aramadan satıra gitme:** 700×600'de doğrulandı (satır `top` 596px, ekran 600px; satır ekran dışında kalıyor). 390×844'te bu turda satır görünüyordu (791px); konum liste yüksekliğine bağlı.
2. **Dosyaya tıklayınca dosya aşağıda açılıyor:** 390×844'te, kapalı ağaçla (6 satır) dosyanın üstü 754px: yalnız 90px'i görünür, sayfa kaymaz. Ağaç uzadıkça dosya ekranın altına iner.
3. **"Pick a file on the left" / "Soldan bir dosya seç":** 390px'te doğrulandı; liste üstte.

Bu turda ek denenen, sorun çıkmayan:

- Diff öncesi build ile karşılaştırma (390px): önce 13 sayfanın hepsi 33–381px taşıyordu; şimdi yalnız Akış (118), Git (30), Kullanım (133). Üçü önceden de vardı ([[JOB-129]]).
- 761px'te 13 sayfanın ölçüleri diff öncesiyle aynı. CSS değişikliklerinin hepsi `max-width` sorgusu içinde; 1280px etkilenmez.
- Kart detayı 320–1100px tek sütun, 1101 ve 1280px iki sütun; yatay kaydırma yok.
- Sidebar: 390×844, 667×375, 900×400'de Tab ile odaklanan her öğe görünür alana geliyor (tema ve dil düğmeleri dahil). 667×375'te sidebar 134px: aynı anda yaklaşık bir bağlantı görünür.
- Görsel editörde `/` menüsü 320 ve 390px'te ekran içinde. Yeni kart formu 320, 390, 667×375'te taşmıyor. Kart kaynak modunda 667×375'te yapışkan çubuklar duruyor, editöre yer kalıyor.
- Typecheck temiz; testler 948/949 (kalan `EMFILE`, sandbox).

**Denenmedi:** içerikli ya da canlı oturum sayfası (sahte transcript'in yalnız başlığı yüklendi; 390px'te mesaj kutusu ekranın altında, yatay taşma yok), gerçek diff'li inceleme sayfası, proje değiştiricinin açık listesi (CSS'te akış içinde, koddan bakıldı), Safari, Firefox, dokunmatik.

## QA sonrası düzeltme

- **Bulgu 1 ve 2:** liste dosyanın üstündeyken dosya ya da arama sonucu seçilince sayfa dosyanın başına kayıyor (`FileBrowser.tsx`); satırı editör oradan ortalıyor. `.file-main` tek sütunda en az `100vh`: dosya yüklenirken de kayacak yer olsun.
- **Bulgu 3:** `pickFile` artık yön söylemiyor.
- **Ölçüm** (320×640, 390×844, 700×600, 760×800, 1100×500): dosyanın üstü ekranın 0'ında; aranan satır hem yeni açılan hem açık dosyada ekran içinde. 1280×700'de sayfa kaymıyor.
- Typecheck ve build temiz, testler 948/949 (kalan `cards-api`, sandbox `EMFILE`). Kod incelemesi temiz. Otomatik test yok: yerleşim ölçümü ister.
- Bilinen: tek sütunda listede zaten seçili dosyaya tekrar tıklamak sayfayı kaydırmıyor; dosya seçilmemişken "Bir dosya seç" yazısının altında bir ekran boşluk var.
- Değişiklik commit'lenmedi.

## QA (üçüncü tur, düzeltme doğrulaması)

QA: geçti

İlk iki turdaki üç bulgu kapandı. Gerçek panel, atılabilir proje, BrowserOS neo (Chromium); 320×640, 390×844, 700×600, 760×800, 761×800, 1100×500, 1101×700, 1280×700.

- 1100px ve altında `long.md`, boş dosya ve ikili dosya seçilince dosyanın üstü ekranın 0'ında.
- 3000 satırlık `code.ts`'te aranan satır hem ilk tıklamada hem açık dosyada tekrar tıklamada ekran içinde.
- Sekiz boyutta da yatay taşma yok. 1101 ve 1280px'te dosya seçmek sayfayı dosyaya kaydırmıyor.
- 390px'te kaydedilmemiş değişiklikle başka dosyaya geçiş: onay sonrası sayfa yeni dosyanın başında kalıyor.
- "Bir dosya seç" metni yön söylemiyor.
- Typecheck ve build temiz; testler 948/949, kalan `cards-api` (`EMFILE`, sandbox).

Otomatik test eklenmedi: davranış yerleşim ölçümüne bağlı, projede tarayıcı testi düzeni yok.

**Denenmedi:** Safari, Firefox, dokunmatik, gerçek telefon; canlı oturum sayfası. Tıklamalar DOM `click` olayıyla yapıldı (tarayıcı aracının overlay'i işaretçiyi kesiyordu). Değişiklik hâlâ commit'lenmedi.

- panel: review → done · work.merge · 2026-12-26 00:24
