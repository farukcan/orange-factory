---
title: Hesap limit barlarına sıfırlanmaya kalan süre göstergesi ekle
status: done
created: 2026-12-31
qa: passed
---

Hesap limit kartında bar yalnız kullanılan yüzdeyi gösteriyor; sıfırlanma zamanı ve kalan süre altında metin olarak duruyor. Kullanımın zamana göre hızlı mı yavaş mı gittiği bardan okunmuyor. Örnek: Claude'un "Your usage" ekranı; barın üstünde pencerenin neresinde olunduğunu gösteren dikey çizgi, altında "Now: 27 min of 5 hr" / "Now: day 6 of 7".

**Yapılacaklar**
- `web/src/pages/AccountLimits.tsx` `Meter`: barın üstüne "şimdi" çizgisi koy. Yeri = pencerenin geçen payı: `1 - (resetsAt - checkedAt) / pencere süresi`, 0-1 arasına sıkıştırılmış. Pencere süresi 5 saat ve 7 gün; `Meter`'a prop olarak gelir.
- Çizginin altına geçen süreyi yaz: 5 saatlikte "Şimdi: 27 dk / 5 sa", haftalıkta "Şimdi: 6. gün / 7". Bar kenarında metin karttan taşmaz.
- Var olan "sıfırlanma … (kalan süre)" metni kalır.
- `resetsAt` null ya da pencere bildirilmemişse çizgi ve metni çizilmez.
- Çizgi, dolgunun ve boş barın üstünde, açık ve koyu temada seçilir. Stil `usage.css`'te; ortak `.bar` değişmez (bağlam penceresi ve `ui.tsx` de kullanıyor).
- Metinler TR ve EN sözlüğüne (`web/src/i18n/sessions.*.ts`) eklenir.
- Pay hesabı saf fonksiyon olur, testi yazılır: pencere başı, ortası, sonu, süresi geçmiş `resetsAt`.

Sunucu değişmez: `resetsAt` zaten geliyor. `AccountLimits` hem Hesaplar sayfasında hem Genel bakış'ta kullanılıyor, ikisi de değişir.

**Kapsam dışı:** örnekteki "On track" tahmini, "2x" rozeti, oturumun durum satırı (kalan süreyi `↺` ile zaten yazıyor).

**Doğrulama:** typecheck ve testler; Hesaplar ve Genel bakış sayfalarının açık/koyu temada, geniş ve dar ekranda görüntüsü; çizginin yeri yazan kalan süreyle tutarlı.

- panel: todo → doing · kanban · 2026-12-31 19:49

## Sonuç (developer)
- Yapıldı, `of/JOB-194` dalında; main merge edildi (`8a160e0`, testler 1577/1579). Süre metni kartın diğer süreleriyle aynı biçimde: "Şimdi: 27dk / 5sa".
- typecheck geçti. Tüm testler: 1558/1562; kalan 4'ü `card-work`, `cards-api` (EMFILE, sandbox), `merge`, `merge-resume`. `merge` ikilisi tek başına geçiyor.
- Görüntü: `AccountLimits` sahte veriyle render edildi (TR, açık/koyu, 1440/390px). Canlı panelde Hesaplar ve Genel bakış sayfaları açılmadı.

## QA
- Diff kabul maddeleriyle karşılaştırıldı: hepsi karşılanıyor, sunucu ve ortak `.bar` değişmemiş.
- Bu branch'in build'iyle açılan panelde Hesaplar ve Genel bakış sayfaları, sahte limit verisiyle denendi (TR/EN, açık/koyu, 1440/390/320px): çizginin yeri yazan kalan süreyle tutarlı; metin karttan taşmıyor, yatay kaydırma yok; `resetsAt` null ya da pencere yokken çizgi ve metin yok. Görüntüyle kontrol: TR, Hesaplar, 1440/390px, açık/koyu.
- Uç durumlar: pencere başı, ortası, sonu, süresi geçmiş `resetsAt`, pencereden uzak `resetsAt`, %0, %100, %130, `no_plan`, hata.
- Eklenen test: `test/account-limits.test.ts` (sıfırlanma ya da pencere yokken çizgi yok; sonda "day 7 of 7").
- typecheck geçti. Tüm testler (yeni dosyadan önce): 1558/1562. Kalan 4'ün ikisi (`card-work`, `cards-api`) `EMFILE` (sandbox); `content-search` ve `merge` tek başına geçiyor.
- Gerçek hesaptan gelen limit verisiyle denenmedi. Değişiklikler commit'siz.

QA: geçti

- panel: review → doing · work.send_back · 2026-12-31 22:48
- panel: doing → review · work.review · 2026-12-31 22:49
- panel: qa: passed → — · QA started · 2026-12-31 22:49

## QA (main merge sonrası)
- `8a160e0` kontrol edildi: conflict yalnız `AccountLimits.tsx` import satırında, iki tarafın değişikliği de korunmuş (`percent` ve `windowElapsed`). Diff kabul maddelerinin hepsini karşılıyor; sunucu ve ortak `.bar` değişmemiş. Güncel `main` (3 commit ileride) ile conflict yok.
- typecheck ve build geçti. Testler 1577/1579; kalan 2'si `cards-api` (`EMFILE`, sandbox watcher limiti).
- Bu branch'in build'iyle açılan panelde sahte limit verisiyle: Hesaplar (açık/koyu, 1440/390px) ve Genel bakış (açık 1440px, koyu 390px) görüntülendi. Çizginin yeri yazan kalan süreyle tutarlı, metin karttan taşmıyor, yatay kaydırma yok; sıfırlanma ya da pencere yokken çizgi ve metin yok.
- Gerçek hesaptan gelen limit verisiyle denenmedi.

QA: geçti

- panel: review → done · work.merge · 2026-12-31 22:52
