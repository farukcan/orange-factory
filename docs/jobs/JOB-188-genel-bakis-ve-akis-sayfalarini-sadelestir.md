---
title: Genel bakış ve Akış sayfalarını sadeleştir
status: done
created: 2026-12-31
qa: passed
---

Karar: [[MD-051]]. Kurallar: [[KNW-004]]. Önce [[JOB-187]] bitsin, aynı bileşenlere dokunur.

**Kabul**
- [x] Genel bakış'ta harcama kutuları yok; aynı veriler Harcama'da duruyor.
- [x] Canlı oturum yoksa bölüm görünmüyor, varsa liste görünüyor.
- [x] Akış'ın açıklaması "?" içinde, klavyeyle açılıp kapanıyor, ekran okuyucuda adı var.
- [x] Yüzde dile göre yazılıyor: TR `%5`, EN `5%`.

**Doğrulama:** canlı oturum varken ve yokken; TR ve EN; açık ve koyu tema, 1440 ve 390px.

- panel: todo → doing · kanban · 2026-12-31 19:43

**Sonuç** ([[AD-053]])
- Kod `of/JOB-188` dalında, commit edilmedi. Typecheck ve build geçti; vitest 1557/1558 (tek hata sandbox'ın `EMFILE` sınırı: `cards-api.test.ts` dosya izleme; 60 sn timeout ile).
- `test/percent.test.ts` eklendi; README.md, BENIOKU.md ve `docs/spec.md`'den Genel bakış'taki harcama özeti çıktı.
- Görüntü (headless): Genel bakış açık 1440 TR (canlı oturum yok) ve koyu 390 EN (canlı oturum sahte veriyle); Akış koyu 390 TR ve açık 1440 EN. "?" Enter, Space ile açılıyor; Enter, Esc ile kapanıyor. Koyu 390'da popover'ın ortalanması son düzeltmeden sonra ölçüldü (x=16, genişlik 358).
- Denenmedi: koyu 1440, açık 390; ekran okuyucu (yalnız erişilebilir ad doğrulandı).

**QA: geçti**
- Harcama kutuları: Genel bakış'ta yok; Toplam, Bu ay, Oturumlar Harcama'da duruyor.
- Canlı oturum: hiç oturum yokken ve yalnız kapalı oturum varken bölüm yok; canlı oturumda (sahte veri, çok uzun ad) liste var. Yatay taşma yok.
- "?": TR ve EN'de Enter ve Space açıp kapatıyor, Esc ve dışarı tıklama kapatıyor, odak düğmede kalıyor; erişilebilir adı "Akış açıklaması" / "About the flow". Gerçek ekran okuyucu denenmedi.
- Yüzde: Genel bakış ve Hesaplar limitlerinde TR `%5 %100 %0`, EN `5% 100% 0%`; veri yoksa `—`. Durum satırı, Context analizi ve görsel büyüteç yalnız koddan ve `percent()` testinden kontrol edildi.
- Tarayıcı (headless): TR ve EN, açık ve koyu, 1440 ve 390px'in sekiz birleşimi; sayfa hatası yok.
- Typecheck ve build geçti; vitest 1557/1558 (tek hata sandbox'ın `EMFILE` sınırı: `cards-api.test.ts` dosya izleme).
- Eklendi: `test/overview-flow.test.ts` (boş bölüm, harcama tekrarı, `Help` adı ve popover bağı); tek başına geçiyor.
- Kapsam dışı: Hesaplar ve Harcama'daki açıklama paragrafları için [[JOB-198]].
- Değişiklikler hâlâ commit edilmedi.

- panel: review → done · work.merge · 2026-12-31 22:48
