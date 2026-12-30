---
title: Salt okunur liste alanını JSON yerine okunur göster
status: done
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-039]]. Toplantı: [[MTG-010]].

**Sorun:** [[HD-021]] gibi kartlarda `options` alanı formun yarısını kaplayan ham JSON (`cards/cells.tsx`, `valueText`).

**Yapılacak:** salt okunur alanda, nesne listesi numaralı liste olsun: başlık, altında artılar ve eksiler. Tablo ve süzme metni bu işin dışında.

**Kabul**
- [x] Kararı verilmiş HD kartında JSON işareti görünmez; başlık, artı ve eksiler okunur, hiçbir veri gizlenmez.
- [x] `title` taşımayan nesnenin alanları da okunur görünür.
- [x] Kaydetmek `options` alanını değiştirmez.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-27 19:03

## Yapılan (branch `of/JOB-149`)
- `web/src/cards/ObjectList.tsx`: nesneli liste numaralı liste; başlık, altında her alan satır satır (artı/eksi etiketli, ötekiler anahtar adıyla). Alan formun tüm genişliğini alır. Kart formu ve Dosyalar'daki özellik satırları aynı bileşeni kullanır.
- Salt okunur kalır, `onChange` çağrılmaz: kaydetmek `options`'ı değiştirmez. `docs/spec.md` güncellendi.
- Doğrulama: typecheck temiz; testlerde yalnız sandbox kaynaklı hatalar (worktree CLI, fs.watch EMFILE). Görüntü: HD-021, 1440×900 ve 390×844, açık/koyu, TR/EN.
- QA için: görüntüler gerçek panelden değil, bileşenin build CSS'iyle statik render'ından; panelde kaydetme elle denenmedi.

## QA (2026-12-27)
Gerçek panelde (worktree build'i, atılabilir proje kopyası, headless) denendi.
- Kriter 1: HD-021'de JSON işareti yok; başlık, artı, eksi tam. Bakılan: 1440×900 koyu EN, 1440×900 açık TR, 390×844 açık ve koyu TR (390 EN bakılmadı); yatay taşma yok. Kart formu ve Dosyalar özellik satırları.
- Kriter 2: `title`'sız ve sayı `title`'lı nesne birim testinde; boş `title`, boş liste, `media`, uzun kelime panelde okunur; veri gizlenmiyor.
- Kriter 3: kart formunda ve Dosyalar'da başka alan değiştirilip ⌘S: diskte yalnız o alanlar değişti, `options` bayt bayt aynı.
- typecheck temiz; 1415 testten 2'si sandbox'ta düştü (`card-work` CLI build yokken, build sonrası geçti; `cards-api` fs.watch EMFILE). `test/field-input.test.ts` genişletildi (artı/eksi etiketi, metin olmayan `title`), 58/58.
- Not: "önce" görüntüsü alınmadı. Liste olmayan tek nesne alanı hâlâ JSON (kapsam dışı, şemalarda böyle alan görmedim).
- Değişiklikler branch'te henüz commit'lenmedi.

QA: geçti

- panel: review → done · work.merge · 2026-12-27 20:16
