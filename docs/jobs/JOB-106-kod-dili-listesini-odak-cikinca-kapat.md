---
title: Kod dili listesini odak çıkınca kapat
status: done
created: 2026-12-24
plan: PLAN-016
story: STORY-008
---

[[JOB-085]] QA'inde doğrulandı; o işten önce de vardı.

**Adımlar:** yeni kart formu, görsel mod, bir kod bloğu ekle. Dil düğmesine bas, son dile (`yaml`) kadar Tab'la, bir kez daha Tab, sonra Esc.

**Olan:** odak "Kopyala" düğmesine geçer ama liste açık kalır. Esc listeyi kapatmaz, formu kapatmaya kalkar: "kaydedilmemiş" sorusu çıkar. Yazılan metin kaybolmaz.

**Olması gereken:** odak listeden ve düğmesinden çıkınca liste kapanır; liste açıkken Esc yalnız onu kapatır.

## Yapılacaklar

1. Odak çıkışını yakala ve listeyi kapat. Liste Crepe'in `LanguagePicker`'ında; kapatma ayarı yok, dışarı tıklama kapatıyor.

**Doğrulama:** aynı adımlar, ayrıca Shift+Tab ile geri çıkış; arama, Enter, Esc ve fareyle seçme hâlâ çalışıyor.

- panel: todo → doing · work.start · 2026-12-25 01:06

## Sonuç

- Odak listeden ve düğmesinden çıkınca liste kapanıyor (Tab ve Shift+Tab). Liste açıkken Esc, odak editörün neresinde olursa olsun yalnız listeyi kapatıyor; ikinci Esc formu kapatmayı soruyor.
- Değişen: `web/src/files/visual/toolbar-keys.ts`, `VisualEditor.tsx` (`onBlur`), `test/toolbar-keys.test.ts`. Crepe'te kapatma ayarı olmadığı için açık listenin düğmesine basılıyor.
- Fare basışı listenin içindeyken odak çıkışı sayılmıyor: "sonuç yok" satırına basınca odak metne kayıyor, liste yine açık kalıyor. Dışarı tıklama eskisi gibi Crepe'te.
- **Gerçek Chromium'da** (headless, gerçek `NewCardDialog`, tek sayfalık deneme build'i), 1100 ve 390px: hata eski kodda üretildi, yenisinde yok. Arama, Enter, Esc, fareyle seçme, düğmeyle aç/kapa, tekerlek, dışarı tıklama ve iki kod bloğu çalışıyor.
- Typecheck temiz, testler 841/842; kalan `cards-api` dosya izleme testi (sandbox: `EMFILE`).
- Tarayıcı denemesinden sonra tek satır değişti: iki liste birden açıksa Esc ve Enter odaktaki listeyi kapatıyor. Bu durum tarayıcıda denenmedi.
- **Denenmedi:** Safari, Firefox, canlı panel.

**İnceleyen için:** değişiklik commit'lenmedi.

## QA: kaldı

Karttaki adımlar düzelmiş; ama aynı hata listenin içine fareyle basıldıktan sonra duruyor. Metin kaybolmuyor.

**Sorun: "sonuç yok" satırına (ya da listenin üst boşluğuna) basınca odak listeden çıkıyor, liste artık kendiliğinden kapanmıyor**

1. Yeni kart formu, Editör modu, bir kod bloğu ekle. Dil düğmesine bas, `zzzz` yaz, "sonuç yok" satırına tıkla, Tab, Esc.
   - **Olan:** tıklamayla odak kod metnine kayar. Tab odağı formun düğmesine götürür, liste açık kalır. Esc listeyi kapatmaz, formu kapatma sorusunu açar.
   - **Olması gereken:** odak çıkınca liste kapanır; liste açıkken Esc yalnız onu kapatır.
2. İki kod bloğunda: ikincinin listesinde "sonuç yok" satırına tıkla, sonra birincinin dil düğmesine bas.
   - **Olan:** iki liste birden açık kalır. İlk Esc birinciyi kapatır, ikinci Esc ikinci liste açıkken formu kapatma sorusunu açar.
   - **Olması gereken:** ikinci liste, birinci açılırken kapanır.

**Neden:** `closeLeftLanguageList`, basış sürerken (`:active`) odak çıkışını atlıyor. Odak bir kez dışarıda olunca sonraki `blur` listeden gelmiyor, kapatan kalmıyor.

**Öneri:** `.language-picker` içinde, arama kutusu dışındaki `mousedown`'a `preventDefault` (Crepe temizleme düğmesinde aynısını yapıyor). Odak arama kutusunda kalır. Sayfaya enjekte edip denedim: iki yol da düzeldi; fareyle seçme, arama + Enter, temizleme ve Esc çalıştı. Tekerlek ve kaydırma çubuğu bununla denenmedi. `:active` denetimi Safari'de düğmeye basış için hâlâ gerekebilir.

**Geçenler** (headless Chromium 156, bu worktree'nin build'iyle çalışan gerçek panel, geçici proje; eski build ile karşılaştırıldı):

- 1100 ve 390px: Tab ve Shift+Tab ile çıkış (eskide hata üretildi), arama + Enter, fareyle seçme, dışarı tıklama, düğmeyle aç/kapa.
- Yalnız 1100px: arama kutusunda, dilde ve düğmede Esc; arama temizleme; bir liste açıkken öbür bloğun düğmesine basma; iki liste açıkken Enter'ın odaktakini kapatması (yukarıda denenmedi denen satır).
- Typecheck temiz, testler 841/842; kalan `cards-api` dosya izleme testi, sandbox'ta `EMFILE`.

**Test eklenmedi:** hata tarayıcının odak davranışında, projede DOM'lu test ortamı yok. **Denenmedi:** Safari, Firefox.

- panel: review → done · work.merge · 2026-12-25 01:29
