---
title: Görsel editörün menülerini klavye ve ekran okuyucuya uygun yap
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-077]]'den sonra. Spike'ta ([[JOB-072]]) Crepe'in kendi hali bu ölçütü geçmedi; aşağıdaki çözümler denendi, çalıştı.

## Yapılacaklar

1. `/` menüsü `renderMenu` ile: `role="listbox"` / `option`, editörde `aria-activedescendant`; oklar, Enter, Esc.
2. Menü `floatingUIOptions: {strategy: "fixed"}` ve `position: fixed`, en çok 240px yükseklik. Yoksa boş yeni kart formunda kırpılıyor. Araç çubuğunu ve link kutusunu da küçük dialog'da dene.
3. Alt+F10 araç çubuğuna odaklar, Esc editöre döner. Bugün araç çubuğundaki Esc dialog'u kapatıyor.
4. Araç çubuğuna `role="toolbar"` ve ad; dil seçici ve kopyala düğmelerinin adları TR / EN.

**Doğrulama:** yalnız klavyeyle, boş ve dolu dialog'da, 390px genişlikte dene; VoiceOver ile menü öğeleri okunuyor (spike'ta denenmedi).

**Bilinen sınır:** `/` menüsü liste öğesinin içinde açılmıyor (Crepe'in kuralı).

## Sonuç

Kod `web/src/files/visual/slash-menu.ts` ve `toolbar-keys.ts`; seçimler [[AD-006]]. Commit edilmedi.

Headless Chromium'da, gerçek `ModalFrame` içinde, 1100 ve 390px genişlikte denendi:
- **Menü:** `listbox` / `group` / `option`, `aria-activedescendant`; oklar (baştan sona döner), Enter, Esc, fare. Boş ve dolu dialog'da kırpılmıyor. Esc yalnız menüyü kapatıyor, Tab ile çıkınca da kapanıyor.
- **Araç çubuğu:** Alt+F10 odaklıyor, ← → geziyor, Esc editöre dönüyor, dialog açık kalıyor. Link kutusunda da Esc öyle.
- **Kod bloğu:** adlar "Dil: ts" / "Language: ts", "Kopyala" / "Copy"; editör açıkken dil değişince yenileniyor. Düğmeler odaklanınca görünüyor (önce yalnız fareyle görünüyordu).
- **Ek düzeltme:** dil listesinde Esc dialog'u kapatıyordu, Enter listeyi açık bırakıp odağı kaybediyordu.
- Typecheck ve build temiz; testler 650/652, kalan ikisi sandbox'tan (`EPERM`, `EMFILE`). Klavye davranışının otomatik testi yok: projede DOM testi altyapısı yok.

**İnsana kalan (`done` için):** VoiceOver ile dene. `/` yaz, okla gez, öğe adı okunmalı; sandbox'ta denenemiyor. Editör henüz hiçbir sayfada olmadığından en erken [[JOB-079]] ile birlikte.

**Bilinen eksik:** araç çubuğunda "kalın açık" bilgisi (`aria-pressed`) yok, Crepe vermiyor.

**[[JOB-079]] için:** editörün kabı 120px'ten kısa olmasın, yoksa araç çubuğu kırpılır.

**QA** (Chromium, gerçek `ModalFrame` içinde, 1100 ve 390px):
- Düzeltildi: menü açıkken Tab odağı kaybediyordu (`BODY`). Kaydırılabilir menü kendisi Tab durağı oluyordu; artık `tabindex="-1"`, Tab sonraki alana gidiyor. Fareyle seçme ve tekerlek yine çalışıyor.
- Geçti: menüde oklar, Enter, Esc, filtre, eşleşme yok, `+` düğmesi, kaydırınca izleme, açıkken dil değişimi, 300px yüksek ekran; araç çubuğunda Alt+F10, oklar, Esc, link ekleme; kod dili seçimi.
- Eklendi: `test/toolbar-keys.test.ts` (Alt+F10, oklar, Esc, kod dili listesi; sahte DOM ile). `/` menüsünün testi hâlâ yok.
- Açık: [[JOB-085]] kod dili listesi kısa editörde kırpılıyor.
- Bilinen: ⌘A ile seçince araç çubuğu çıkmıyor (Crepe'in kuralı), Alt+F10 da bir şey yapmıyor; Shift+ok seçiminde çalışıyor. Menü Esc ile kapanınca yazmaya devam etmek onu yeniden açıyor.
- Denenmedi: VoiceOver, Safari, Firefox, IME ile yazım.

- panel: todo → doing · work.start · 2026-12-23 19:40
- panel: review → done · work.merge · 2026-12-23 20:57
