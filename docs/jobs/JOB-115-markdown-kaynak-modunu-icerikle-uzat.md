---
title: Markdown kaynak modunu içerikle uzat
status: done
created: 2026-12-24
plan: PLAN-019
story: STORY-008
---

Kurallar: [[MD-034]]. [[JOB-114]]'ten sonra: yapışkan çubuk oradan gelir.

## Yapılacaklar

1. Önce ölç: Monaco 300 ve 5000 satırlık markdown'da tam boyda ne kadar yavaşlıyor.
2. Markdown dosyalarında ve kart gövdesinde kaynak modu içerik yüksekliğini izlesin. Uzun dosya yavaşlıyorsa bir üst sınır koy ve üstünde iç kaydırma kalsın; sınırı ve ölçümü bu karta yaz.
3. `CodeEditor.tsx`'teki satıra gitme yalnız editörün içini kaydırıyor; sayfayı da kaydırmalı.

## Kabul ölçütleri

- [x] 300 satırlık dosyada iç kaydırma yoktur, tekerlek sayfayı kaydırır.
- [x] Yazarken imleç ekranda kalır, sayfa sıçramaz.
- [x] Arama sonucundan açılan satır ekranda görünür.
- [x] 5000 satırda yazmak gözle görülür biçimde yavaşlamaz.
- [x] Markdown olmayan dosyalar bugünkü gibidir.

- panel: todo → doing · work.start · 2026-12-25 21:19

## Sonuç

- Markdown dosyalarında, kart ve agent / skill gövdelerinde, yeni kart formunda kaynak modu metin kadar uzuyor (en az `36vh`); sayfa ya da form kayıyor, Kaydet çubuğu üstte kalıyor.
- **Üst sınır konmadı**, yaklaşım değişti: Monaco ekran boyunda kalıyor, sayfanın kaydığı yeri gösteriyor ([[AD-026]]).
- Aramadan açılan satıra sayfa da kayıyor, kod dosyalarında da (yalnız satır ekranda değilse).
- Ek: Dosyalar'da sol sütun yapışkan oldu; yoksa sonuca tıklayınca arama listesi ekrandan çıkıyordu. Agent / skill sayfası da kartlardaki yapışkan çubuğu kullanıyor.

**Ölçüm** (tuştan sonraki kareye kadar, medyan / %95, ms; tek deneme, 868px pencere):

| Satır | Belge boyunda Monaco: harf | Enter | Şimdi: harf | Enter |
|---|---|---|---|---|
| 300 | 40 / 72 | 219 / 299 | 10 / 23 | 18 / 157 |
| 1000 | ölçülemedi, sekme kapandı | – | 11 / 23 | 22 / 30 |
| 5000 | açılmadı, 30 sn yanıt yok | – | 8 / 20 | 18 / 24 |
| `.ts`, 300 (sabit kutu) | – | – | 8 / 21 | 13 / 20 |

**Doğrulama:** gerçek panel, atılabilir kopya proje, BrowserOS neo (Chromium): tekerlek, belge sonunda yazma, PageUp / PageDown, bul kutusu, tümünü seç, sürükleyerek seçme, önizlemeye geçip dönme, arama sonucu (`.md`, `.ts`), kart Form ve Ham, agent sayfası, yeni kart (420px, koyu), reddedilen kayıt. Typecheck temiz, testler 945/946; kalan `cards-api` (sandbox: `EMFILE`). Yeni test: `test/page-scroll.test.ts`; kaydırma eşlemesinin otomatik testi yok, tarayıcı ister.

**İnceleyen için:**

- Değişiklik commit'lenmedi.
- Kısa markdown dosyasında kaynak kutusu artık `70vh` değil `36vh`, görsel editör gibi.
- **Denenmedi:** Safari, Firefox, dokunmatik kaydırma, IME ile yazma, diff ve yedek önizlemesi (tarayıcıda açılmadı).

## QA

QA: geçti

Commit'lenmemiş diff, gerçek panelde (atılabilir kopya proje, BrowserOS neo) denendi. Typecheck ve build temiz, testler 945/946; kalan `cards-api` bilinen sandbox hatası (`EMFILE`).

- **300 satır:** iç kaydırma yok, tekerlek sayfayı kaydırıyor.
- **Yazma:** sonda 12 satır eklendi, imleç ekranda kaldı, her Enter'da sayfa yalnız 20px kaydı.
- **Arama sonucu:** `.md`'de (300 ve 5000 satır, tekrar tıklama, önizlemedeyken) 250. satır ekran ortasına geldi; `.ts`'de satır göründü.
- **5000 satır:** harf medyan 9 ms (en kötü 20), Enter medyan 18 ms (en kötü 53). Sayfa sonu, PageUp, bul kutusu, 200 satır yapıştırma ve geri alma düzgün.
- **Kart gövdesi, agent sayfası, yeni kart formu (420px):** kutu uzuyor, çubuklar üstte, İptal / Oluştur görünür; `⌘S` dosyaya yazdı.
- **Hata halleri:** ağ hatası (`fetch` reddettirilerek) ve disk çakışması belgenin sonundayken üstteki çubukta göründü, yazmaya devam edilebildi.
- **Kenarlar:** boş dosya, sarılan uzun satırlar.
- **Markdown olmayan:** `.ts` sabit kutuda, kendi içinde kayıyor; diff kutusu sabit (558px). Yedek önizlemesi açılmadı, kodda `grows={false}`.

Not (başarısızlık sayılmadı):

- Pencere genişliği değişince uzun sarılan dosyada sayfa imlecin yerini korumuyor; yazınca geri geliyor.
- Dar ekranda Dosyalar kullanışsız; bu işten önce de vardı: [[JOB-127]].
- Denenmedi: Safari, Firefox, dokunmatik, IME, sürükleyerek seçme.
- Kaydırma eşlemesi için otomatik test eklenmedi: tarayıcı ister, projede tarayıcı test düzeni yok.

- panel: review → done · work.merge · 2026-12-25 21:42
