---
title: Menü, odak ve canlı durum için erişilebilirlik düzeltmeleri ile turuncu kontrastı
status: done
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-041]]. Toplantı: [[MTG-010]].

**Yapılacak**
- Menüde ve sınıflarda geçerli sayfaya `aria-current="page"`.
- Ortak `:focus-visible` halkası: 2px accent. Editörlerin kendi halkaları bozulmasın.
- Canlı oturum noktası durumu yalnız renkle söylüyor: şekil farkı ve ekran okuyucu metni ekle. Yanıp sönme `prefers-reduced-motion`'da dursun.
- Menü sayaçlarına ekran okuyucu metni ("3 karar bekliyor").
- "İçeriğe geç" düğmesi, `main`'e odaklanır. Hash router yüzünden `href="#main"` kullanılamaz.
- Açık temada `--on-accent` koyu olsun (3,39:1 → 5,67:1).
- Açık temada pasif birincil düğme koyu temadaki gibi nötr görünsün.

**Kabul**
- [x] Yalnız klavyeyle odak her düğme ve linkte görünür.
- [x] Turuncu üstündeki yazı iki temada da en az 4,5:1.
- [x] Canlı durumlar gri tonlamada ayırt edilir.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-27 02:56

## Sonuç (2026-12-27)

Branch `of/JOB-152`, commit'lenmedi. Karar kaydı: [[AD-034]]. `docs/spec.md` §7 güncellendi.

**Doğrulandı:** typecheck, web build, `validate docs` temiz; 1242/1243 test (tek hata: sandbox'ta dosya izleyici `EMFILE`).
Kararlar sayfasında iki tema, TR/EN, 1440 ve 390px açıldı, yatay taşma yok; Tab ile ilk 16 öğede halka var; "İçeriğe geç"
`main`'e odaklandı; noktalar gri tonlamada şekilden ayrılıyor.

**Doğrulanmadı**
- Görüntülerin yalnız bir kısmı gözle incelendi (390px koyu, 1440px açık/koyu); İngilizce görüntüler yalnız ölçüldü.
- Sayfa içi düğmeler ve editörlerin halkaları tarayıcıda denenmedi (CSS'e göre).
- Canlı noktalar gerçek oturumla değil, sayfaya eklenen örnek işaretlemeyle görüldü.
- Review sonrası iki küçük düzeltme (`main` halkası, hata rozeti metni) tarayıcıda yeniden denenmedi.
- `browseros-neo` headless değil; sandbox Chromium açtırmadı.

**Açık:** açık temada turuncu halka gri zeminde yaklaşık 2,7:1 (WCAG 1.4.11 için 3:1 gerekir). Kart "2px accent" istediği için bırakıldı.

## QA (2026-12-27)

Üç kabul ölçütü karşılanıyor. Commit'lenmemiş diff incelendi; panel geçici bir klonda BrowserOS neo ile denendi (headless değil, kullanıcı onayıyla).

- **Klavye odağı:** 17 sayfa, açık 1440px ve koyu 390px; ayrıca yeni kart dialog'u ve oturum sayfası (açık 1440px). Halkasız düğme ya da link yok; input'lar iç çizgiyi, Monaco kendi halkasını koruyor. Kaydırılan kutunun kenarındaki birkaç düğmede (Git satır düğmeleri, sidebar'ın en altı) halkanın bir kenarı 4px kırpılıyor, halka yine görünüyor.
- **Kontrast:** koyu yazı / turuncu 5,67:1 (hover 6,74), kırmızı üstü açıkta 6,54, koyuda 8,43.
- **Canlı durumlar:** gri tonlamada daire, içi boş kare ve üçgen ayrılıyor; menü rozetleri de. `prefers-reduced-motion`'da yanıp sönme duruyor.
- **Diğer:** "İçeriğe geç" `main`'e odaklanıyor, route değişmiyor; kart sayfasında `aria-current="true"`; sayaçlar ekran okuyucuda cümle; sayfa yatay taşmıyor.
- **Testler:** typecheck ve web build temiz; 1242/1243 (tek hata sandbox'ta `EMFILE`). Eklenen `test/theme-contrast.test.ts` (2 test, geçiyor, commit'lenmedi) turuncu ve kırmızı üstü yazıyı 4,5:1'de tutar.

**Denenmedi:** "önce" görüntüleri, görsel (Milkdown) editör, onay dialog'ları, hata rozeti, çevrimdışı hal. İngilizce arayüzde yalnız menü ve Genel bakış açıldı.

**Açık (değişmedi):** açık temada turuncu halka gri zeminde 2,3–2,7:1 (WCAG 1.4.11: 3:1). Kart "2px accent" istiyor; koyulaştırmak istenirse ayrı karar.

**Kapsam dışı, yeni işler:** [[JOB-160]], [[JOB-161]].

QA: geçti

- panel: review → doing · work.send_back · 2026-12-27 17:05
- panel: doing → review · work.review · 2026-12-27 17:06

## QA 2. tur: main merge'ü sonrası (2026-12-27)

Son QA'dan sonraki fark incelendi: `559e6bb` (kalan iş commit'lendi, `test/theme-contrast.test.ts` dahil) ve `5d8eb00` (main merge'ü: JOB-151, 154, 155).

- **Çakışma çözümleri** (`en.ts`, `tr.ts`): iki tarafın metinleri de duruyor. `App.tsx`'te "İçeriğe geç" ile yeni `Attention` birlikte; kapalı menü düğmesindeki karar sayacı da `Count` kullanıyor.
- **Yeni gelen öğeler** (Menü düğmesi, kısayol düğmesi ve dialog'u): ortak `:focus-visible` seçicisine giriyor, halkayı ezen yeni `outline` kuralı yok (CSS'ten).
- **Testler:** typecheck temiz; 1259/1260 (tek hata yine sandbox'ta `EMFILE`, `cards-api.test.ts`); web build geçti (`--configLoader runner`, çıktı geçici klasöre); `validate docs` temiz. `sidebar-menu.test.ts` kapalı menü düğmesindeki ekran okuyucu metnini de tutuyor.
- **Küçük not (kaldırmaz):** `docs/spec.md` §7 "Erişilebilirlik" satırı `MD-038` diyor; o karar [[MD-041]] ile değişti.

**Denenmedi:** bu turda tarayıcı açılmadı. 390px'te Menü düğmesinin halkası ve kısayol dialog'u gözle görülmedi.

QA: geçti

- panel: review → done · work.merge · 2026-12-27 17:08
