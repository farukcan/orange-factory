---
title: 761-870px Komutlar tablosunda uzun tarif adı Çalıştır düğmesini ekran dışına itmesin
status: done
created: 2026-12-27
qa: passed
---

[[JOB-161]] QA'sında bulundu.

**Adımlar:** justfile'a boşluksuz çok uzun (~90 karakter) adlı bir tarif ekle; 761×844'te Komutlar sayfasını aç (menü solda açık).

**Olan:** tablo yatayda 93px (800px'te 54px) kayıyor; "Çalıştır" düğmeleri ekranın sağ kenarının dışında. 900px ve üstünde sorun yok; kısa adlarla 761px'te de yok.

**Olmalı:** orta genişlikte de düğme ve odak halkası tamamen görünür.

**Ayrıca (küçük):** 390×844'te Tab sayfayı kaydırdığında ekranın altına denk gelen düğmenin odak halkasının alt kenarı 4px kesilebiliyor (düğmenin altı 844px, halka 848px).

**Doğrulama:** 761, 800 ve 870px'te Tab ile görüntü.

- panel: todo → doing · kanban · 2026-12-31 13:29

## Sonuç

`web/src/styles/commands.css`: ilk sütun boşluksuz uzun adı kırıyor, 17ch taban genişliği kısa adları bölünmekten koruyor; düğmelere `scroll-margin-block: 4px`. Commit edilmedi, değişiklik worktree'de.

Headless ölçüm (390, 761, 800, 870, 900, 1440px; ~90 karakterlik alt çizgili ad + uzun açıklama): yatay taşma 0, Tab'da kesilen odak halkası 0, bölünen kısa ad 0. Koyu temada bakılmadı (yalnız yerleşim değişti).

`typecheck` geçti. `vitest` sandbox'ta tam yeşil değil: `cards-api` dosya olayı (EMFILE) ve `images` testi zaman aşımı, süre uzatılınca kalan 2 hata; diğerleri yalnız zaman aşımıydı.

QA: kaldı

**1. 761-780px'te "Çalıştır" düğmeleri kesik; kısa adlarda yeni bozulma.**

Adımlar: bu repo'nun kendi `justfile`'ı (uzun ad yok, gruplar var: `development` …), 761×844, menü açık, Komutlar.

Olan: tablo 31px yatay kayıyor (780px'te 12px); Tab ile gezilen 14 düğmenin 14'ünde odak halkası sağdan 22px kesik. Aynı sayfada yeni kurallar kapatılınca taşma 0. Karttaki senaryo (aynı justfile + 90 karakterlik boşluksuz ad, `development` grubunda) da 761px'te 31px taşıyor (kuralsız 600px).

Olmalı: düğme ve halka tamamen görünür; kısa adlarda önceki gibi taşma yok.

Neden: `td:first-child::after { width: 17ch }` tabanı; Grup + İşlem + Açıklama sütunlarıyla birlikte 761px'e sığmıyor. Geliştirme ölçümünde grup sütunu büyük olasılıkla boştu. Deneme: tarayıcıda `12ch` yapınca iki senaryoda da 761px taşması 0 (`published-version` gibi adların nasıl bölündüğüne bakılmalı; `14ch` yetmiyor, 7px).

**Geçenler:** 800 ve 870px'te taşma 0; 390, 800, 870px'te Tab ile 15 düğmenin hiçbirinde halka kesilmiyor. `typecheck` ve `row-buttons`, `table-scroll`, `theme-contrast`, `just` testleri (14/14) geçti.

**Bakılmadı:** açık temada görüntü (yalnız yerleşim değişti). Otomatik test eklenmedi: projede yerleşim ölçen tarayıcı testi yok.

**Ölçüm:** headless Chromium sandbox'ta açılmadı; browseros-neo ile, `$TMPDIR` altındaki atılabilir proje klonunda.

- panel: review → doing · work.send_back · 2026-12-31 19:37

## QA sonrası düzeltme

**Neden:** ilk ölçüm İngilizce arayüzdeydi. "ÇALIŞTIR" düğmesi "RUN"dan geniş; 17ch taban 761px'te Türkçede 31px taşıyor, İngilizcede 0 (eski CSS ile iki dilde ölçüldü). Grup sütunu doluydu.

**Düzeltme:** satırların alt alta dizildiği dar düzen 760px yerine 870px'e kadar geçerli; 17ch taban yalnız 871px ve üstünde. `12ch` seçilmedi: kısa adları böler.

**Ölçüm** (headless; TR ve EN; uzun adlı ve uzun adsız; 390, 760, 761, 780, 800, 870, 871, 900, 1440px): yatay taşma 0, Tab'da kesilen halka 0, bölünen kısa ad 0. 761 ve 871px görüntüsüne Türkçe, açık temada bakıldı. `typecheck` ve `row-buttons`, `table-scroll`, `theme`, `just` testleri geçti; tüm test takımı yeniden koşulmadı. Commit edilmedi.

QA: geçti (düzeltme sonrası tekrar)

Önceki "QA: kaldı" maddesi giderildi.

- **Ölçüm:** atılabilir klonda gerçek panel; repo'nun `justfile`'ı + boşluksuz ~90 karakterlik tarif, argümanlı tarif, ~600 karakterlik çıktı satırı veren tarif (çıktı açıkken). TR ve EN; 390, 760, 761, 780, 800, 870, 871, 880, 900, 1024, 1440px × 844.
- **Sonuç:** 22 durumun hepsinde tablo ve sayfa yatay taşması 0; Tab ile gezilen 18 düğmenin 18'inde halka kesilmiyor; 20 karakterden kısa adların hiçbiri bölünmüyor.
- **Görüntü:** 800px koyu (alt alta) ve 871px açık (tablo) temada bakıldı.
- `typecheck` ve build geçti. `npm test`: 1498/1500; kalan 2 hata ve 1 yakalanmamış hata sandbox ortamında (görülen: dosya izlemede `EMFILE`), bu iş yalnız CSS değiştiriyor.
- Otomatik test eklenmedi: projede yerleşim ölçen tarayıcı testi yok.
- Değişiklik hâlâ commit edilmedi (`web/src/styles/commands.css`).

- panel: review → done · work.merge · 2026-12-31 19:42
