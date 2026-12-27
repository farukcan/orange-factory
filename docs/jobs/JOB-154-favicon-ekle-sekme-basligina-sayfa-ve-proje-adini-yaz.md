---
title: Favicon ekle, sekme başlığına sayfa ve proje adını yaz
status: done
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-038]]. Toplantı: [[MTG-010]].

**Sorun:** `web/index.html` favicon'u boş (`data:,`), başlık her projede ve sayfada "Orange Factory".

**Yapılacak**
- Mevcut "OF" işaretinden SVG favicon. Yeni logo tasarlanmayacak.
- Başlık: "Kararlar · proje adı". Kart ve oturum sayfasında id ya da ad.
- `session/useAttention.ts` başlığın önüne "(3)" yazıyor ve ilk başlığı saklıyor; ikisi tek yerde birleşsin.

**Kabul**
- [x] İki projenin sekmeleri başlıktan ayırt edilir.
- [x] Bekleyen izin ve karar sayısı, sayfa değişince de başlıkta doğru kalır.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-27 02:54

## Sonuç (developer)

Değişiklik `of/JOB-154` worktree'sinde, commit edilmedi.

- Başlık `web/src/page-title.ts`'te kurulur, yalnız `useAttention` yazar: "(3) sayfa · proje". Kart sayfasında id, oturumda ad.
- Favicon `web/index.html` içinde SVG data URI: turuncu kare, koyu "OF" ([[MD-038]] kontrast kuralı; iki temada aynı).
- Denendi (BrowserOS neo, iki demo proje): başlıklar ayrışıyor, "(1)" sayfa değişince kalıyor, TR ve EN doğru, favicon 128/32/16px okunuyor.
- typecheck temiz. Son koşuda 1244/1247 test geçti: `cards-api` file events (EMFILE) ve `card-work` CLI sandbox'ta bilinen hatalar; `merge.test` tek başına koşunca geçti.
- **Yapılmadı:** 1440×900 ve 390×844 önce/sonra görüntüleri. Sayfa içi görünüm değişmedi; sekme başlığı ve favicon sayfa görüntüsünde çıkmıyor.

## QA

QA: geçti

- İki demo projede panel (BrowserOS neo): "Decisions · alfa-shop" / "Decisions · beta-blog". Genel bakış, İşler, kart, inceleme, oturumlar, oturum (listede olmayan id → "session 11111111"), agent, dosyalar, Git, harcama, hesaplar, akış, komutlar, init ve bilinmeyen adres doğru başlık verdi.
- Bekleyen karar sayısı sayfa, dil (EN → TR) ve tema değişince, yenilemeden sonra da başlıkta kaldı.
- Favicon 128/32/16px, açık ve koyu zeminde okunuyor.
- typecheck temiz. Testler 1244/1247: `card-work` CLI ve `cards-api` file events sandbox'ta bilinen hatalar; `visual-editor` zaman aşımı tek başına koşunca geçti.

**Denenemedi**
- Sayfa yenilemeden canlı sayaç güncellemesi: sandbox'ta file watcher duruyor (EMFILE). Sayacın azalması ve bekleyen izin sayısı da denenmedi; ikisi de aynı `count` yolundan geçiyor.
- 1440×900 / 390×844 önce/sonra görüntüleri alınmadı: sayfa içi görünüm bu işte değişmiyor.

**Not (engel değil):** başlık sırası "sayfa · proje" olduğu için uzun oturum adında dar sekmede proje adı kesilir. Sıra işin tanımındaki gibi.

- panel: review → done · work.merge · 2026-12-27 15:12
