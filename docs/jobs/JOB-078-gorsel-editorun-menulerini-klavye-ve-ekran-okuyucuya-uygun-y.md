---
title: Görsel editörün menülerini klavye ve ekran okuyucuya uygun yap
status: todo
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
