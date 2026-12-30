---
title: Kart tablosunu son değişene göre sırala, kısa değerleri tek satırda tut
status: done
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-039]]. Toplantı: [[MTG-010]].

**Yapılacak** (`cards/views/CardTable.tsx`)
- Varsayılan sıra: `updated`, yeniden eskiye.
- Id, tarih ve kart id'si gibi boşluksuz değerler ile sütun başlıkları satır kırmasın.

**Kabul**
- [x] Tablo en son değişen kartla açılır; başlığa tıklayarak sıralama eskisi gibi çalışır.
- [x] 1440px'te `created`, `plan`, `story` tek satır; uzun serbest metin alanı yine kırılır.
- [x] 390px'te sayfa yatay kaymaz, tablo kendi kutusunda kayar.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-28 15:48
- panel: started by an agent (session a9fb742c-d070-4800-919c-568d3e885bd4) · 2026-12-28 15:48

**Sonuç** (dal `of/JOB-147`)
- Tablo `updated` yeniden eskiye açılıyor; boşluksuz değerler, değişme tarihi ve sütun başlıkları satır kırmıyor.
- Doğrulama: typecheck temiz; vitest 1422 geçti, 3 test sandbox yüzünden kaldı (EMFILE/EPERM). 181 işle headless önce/sonra, 1440×900 ve 390×844, koyu TR ve açık EN (diğer tema/dil çaprazları bakılmadı). 390px'te sayfa genişliği 390, tablo kendi kutusunda kayıyor.
- Sınır: boşluklu id listesi (`JOB-1, JOB-2`) dar sütunda tireden kırılabilir; şu anki şemalarda böyle alan yok.

QA: geçti

- Kabul 1: tablo `updated` yeniden eskiye açılıyor; `id` ve `updated` başlıkları iki yöne sıralıyor, `created` ve `plan` artan sıralıyor (DOM click), süzme çalışıyor, sonuçsuz süzmede satır yok.
- Kabul 2: 1440px'te jobs, stories, human-decisions, meetings, agent-decisions tablolarında başlık, id, tarih, kart id'si satır kırmıyor; `options`, `decision`, `note`, `participants` kırılıyor.
- Kabul 3: 390px'te beş tabloda da sayfa genişliği 390, tablo kendi kutusunda kayıyor.
- Açık/koyu × TR/EN × 1440×900/390×844: sekiz birleşimin hepsi ölçüldü (görüntüye iki tanesinde bakıldı).
- Test eklendi: `test/card-table.test.ts`. Typecheck temiz; vitest 1426 geçti, 1 kaldı (`file events`, sandbox EMFILE; bu dal yalnız `web/` ve teste dokunuyor).
- Not (hata değil): `session` artık tek satır olduğundan human-decisions tablosu 1440px'te 1621px'ten 1920px'e genişliyor; kutu içinde kayıyor.

- panel: review → done · work.merge · 2026-12-29 21:27
