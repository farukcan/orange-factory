---
title: Kod dili listesinin kısa editörde kırpılmasını gider
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-078]] QA'inde bulundu. Editörü kısa bir kapta (yeni kart formu gibi) etkiler.

**Adımlar:** gövde `a`, kısa bir kod bloğu, `b` olsun; editör içeriği kadar yüksek. Dil düğmesine ("Dil: ts") bas.

**Olan:** liste 472px yüksek ve metnin içinde durur. `.visual-editor` onu keser: arama kutusu ve bir iki dil görünür, gerisi için editörün kendisi kaydırılır. Chromium'da 390px genişlikte görüldü.

**Olması gereken:** arama kutusu ve listenin birkaç satırı görünür, liste kendi içinde kayar.

## Yapılacaklar

1. Listeye küçük bir en çok yükseklik ver (`web/src/styles/visual-editor.css`); yetmezse `/` menüsündeki gibi ekrana sabitle ([[AD-006]]).

**Doğrulama:** aynı adımlar 1100 ve 390px'te; klavyeyle ara, Tab, Enter, Esc hâlâ çalışıyor.

- panel: todo → doing · work.start · 2026-12-24 02:28

## Sonuç

- Yalnız `web/src/styles/visual-editor.css` değişti: liste en çok 200px ve kendi içinde kayıyor, ekrana sabit, yeri dil düğmesine bağlı ([[AD-012]]). Yükseklik sınırı tek başına yetmiyordu.
- **Gerçek Chromium'da** (gerçek `VisualEditor` ve `ModalFrame`, tek sayfalık deneme build'i), 1100 ve 390px: içeriği kadar yüksek editörde önce arama kutusu ve 1 dil görünüyordu, şimdi arama kutusu ve 7 dil. Uzun metnin sonundaki blokta ve 36vh'lik form kutusunda da 7 dil.
- Altta yer yoksa üste açılıyor; editör kayınca düğmeyi izliyor. 300px yüksek ekranda liste 90px'e iniyor ve düğmenin alt 11px'ini örtüyor.
- Klavye: arama, Tab, Enter, Esc çalışıyor, Esc dialog'u kapatmıyor. Fareyle seçme de çalışıyor.
- Typecheck temiz, testler 742/745; kalan üçü `card-work`, `cards-api`, `port` (sandbox: `EPERM`, `EMFILE`). Kalıcı otomatik test yok, projede DOM test aracı yok.
- **Denenmedi:** panelin kendi içinde yeni kart formu, Safari, Firefox, anchor desteklemeyen tarayıcı.
- **Bilinen, bu işten önce de vardı:** son dilden sonra Tab'a basınca liste açık kalıyor; o anda Esc dialog'u kapatıyor.

## QA (2026-12-24): geçti

- **Yeni kart formu denendi** (yukarıda "Denenmedi" yazıyordu): panelin gerçek arayüzü, gerçek server kodundan alınmış yanıtlarla tek sayfa olarak, Chromium'da. Canlı panel açılamadı, sandbox port açtırmıyor.
- 1100 ve 390px (yükseklik 800): eski CSS'te tam görünen dil 3 ve liste kaymıyor, yenide 7 ve liste kendi içinde kayıyor. Arama kutusu hepsinde görünür.
- 390px'te liste üste açılıyor. İki kod bloğunda her liste kendi düğmesinde; metin kayınca ve pencere daralınca izliyor. 300px yüksek ekranda arama kutusu ve 3 dil.
- Arama, Tab, Enter, Esc ve fareyle seçme çalışıyor; Esc formu kapatmıyor.
- Typecheck temiz, testler 743/745; kalan ikisi sandbox'tan (`EPERM`, `EMFILE`). Kalıcı test eklenmedi: projede DOM test aracı yok.
- Son dilden sonra Tab, Esc kusuru eski CSS'te de aynı: [[JOB-106]].
- **Denenmedi:** Safari, Firefox, anchor desteklemeyen tarayıcı, gerçek telefon.

**İnceleyen için:** değişiklik commit'lenmedi.

- panel: review → done · work.merge · 2026-12-24 20:02
