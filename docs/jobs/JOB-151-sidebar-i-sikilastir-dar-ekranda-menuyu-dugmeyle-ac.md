---
title: Sidebar'ı sıkılaştır, dar ekranda menüyü düğmeyle aç
status: done
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-040]]. Toplantı: [[MTG-010]].

**Sorun:** 900px yükseklikte canlı oturumlar, dil ve tema ekranın altında; "Toplantı kararl…" kesik. 390px'te menü 844px'in yaklaşık 303'ünü kaplıyor.

**Yapılacak** (`styles/base.css`, `components/Sidebar.tsx`)
- Satır boşluğunu ve sınıf adlarının harf aralığını azalt.
- 760px altında menü "Menü" düğmesiyle açılsın (`aria-expanded`). Kapalıyken bekleyen karar, izin ve oturum sayısı düğmede görünsün.
- Genel bakış 390px'te yatay kayıyor: önce taşan öğeyi ölç, sonra düzelt. Şüpheli: `AccountLimits` içindeki `cols-2`, 760px altında daralmıyor.

**Kabul**
- [x] 1440px'te "Toplantı kararları" tam okunur.
- [x] 390px'te bağlantıya basınca menü kapanır, odak kaybolmaz; Esc kapatır.
- [x] 390px ve 320px'te Genel bakış için `scrollWidth - clientWidth` = 0.
- [x] Dokunmatikte menü satırları rahat basılır yükseklikte kalır.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-27 15:18

## Sonuç (2026-12-27, developer)

Değişiklik `of/JOB-151` dalında, **commit edilmedi**. Karar: [[AD-035]].

- **Ölçülen taşma nedeni:** `cols-2` içindeki limit hücresi daralamıyordu (uzun `configDir` + kontrol saati): 390px'te 30px, 320px'te 65px. Sonra: 0 (TR ve EN, menü açık ve kapalı).
- Menü satırı 1440px'te yaklaşık 37px → 30px; dokunmatikte ve dar ekranda 40px. 390px'te kapalı sidebar 304px → 83px.
- "Toplantı kararları" 1440px'te tam okunuyor.
- Typecheck temiz. Testler 1256/1257; düşen `cards-api` file events testi sandbox'taki `EMFILE`.
- Denemeler headless tarayıcıda, klonlanmış projede, taklit hesap / oturum verisiyle yapıldı. Gerçek dokunmatik cihaz ve Safari denenmedi.

**Birleştirirken:** [[JOB-152]] ve [[JOB-159]] da `Sidebar.tsx` / `base.css` dosyalarını değiştiriyor. JOB-152 birleşince "Menü" düğmesindeki bekleyen karar sayacı da onun `Count` bileşenini kullanmalı (şu an ekran okuyucu yalnız sayıyı duyuyor).

## QA (2026-12-27)

QA: geçti

Dört kabul ölçütü karşılanıyor. Commit'lenmemiş diff incelendi; panel geçici bir klonda headless Chromium ile denendi
(oturum ve limit verisi taklit: çok uzun başlık, `configDir`, plan adı ve hata metni).

- **1440×900, TR/EN, açık/koyu:** hiçbir sınıf adı kesik değil, "Menü" düğmesi gizli, satır 29px, canlı oturum listesi kaydırmadan görünüyor.
- **390px ve 320px:** Genel bakış taşması 0 (menü açık ve kapalı). 320px'te 15 sayfanın hepsinde 0.
- **Menü:** bağlantı (geçerli sayfa, canlı oturum, Enter dahil), `+` ve Esc kapatıyor, odak düğmeye dönüyor. `+` dialog'u kapanınca da
  odak düğmede. Kısayol penceresi menüden ve kapalı menüde `?` ile görünür açılıyor; içindeki Esc menüyü kapatmıyor.
  Kapalı düğmede karar, izin ve oturum sayaçları görünüyor.
- **Dokunmatik:** 1024px `pointer: coarse` menü bağlantıları 40px; 390/320px'te en küçük hedef (`+` dahil) 39px.
- **Testler:** typecheck temiz; 1256/1257 (düşen `cards-api` file events: sandbox `EMFILE`). Eklenen `test/sidebar-menu.test.ts`
  (geçiyor, commit'lenmedi): kapalı düğmede `aria-expanded="false"` ve sayaçlar.

**Küçük notlar (engel değil)**
- Açık menüde boş bir yere (ör. "Kartlar" başlığı) dokunup Esc'e basınca menü kapanmıyor: odak `body`'ye geçiyor, Esc yalnız
  sidebar içinden duyuluyor. Klavyeyle gezerken sorun yok.
- `.cols-2` tek sütuna inince, tek sayıda hesapta dar ekranda boş taralı bir şerit (`Fill`) kalıyor. Genel bakış ve Hesaplar.

**Denenmedi:** "önce" görüntüleri, gerçek dokunmatik cihaz, Safari, Init ve yeni oturum alanlarının görsel kontrolü (yalnız taşma ölçüldü).
Görüntülerin yalnız bir kısmı gözle incelendi.

- panel: review → done · work.merge · 2026-12-27 17:04
