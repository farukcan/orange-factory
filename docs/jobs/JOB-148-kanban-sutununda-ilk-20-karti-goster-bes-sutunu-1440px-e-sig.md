---
title: Kanban sütununda ilk 20 kartı göster, beş sütunu 1440px'e sığdır
status: done
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-039]]. Toplantı: [[MTG-010]].

**Sorun:** `done` sütunu 142 kartla uzuyor ve 1440px'te sağdan kesik.

**Yapılacak** (`cards/views/Kanban.tsx`, `styles/cards.css:29`)
- Sütunda ilk 20 kart; fazlası varsa "Tümünü göster · 142". Başlıktaki sayı toplam kalır.
- En az sütun genişliğini beş sütun sığacak kadar indir (hesap: alan yaklaşık 1129px, 210px yeter; ölç).

**Kabul**
- [x] 1440px'te beş sütun yatay kaydırmasız görünür.
- [x] Taşınan kart hedef sütunda görünür kalır.
- [x] Alt+←/→ ile taşımadan sonra odak kartta kalır; "Tümünü göster" klavyeyle çalışır.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-27 19:02

**Sonuç** (commit `e5a8aa2`, dal `of/JOB-148`; [[AD-040]])
- Headless ölçüm, 1440×900: önce alan 1129px, içerik 1140px (taşıyor); sonra 1129/1129. Sayfa yüksekliği 17.4k px → 2.5k px. TR/EN, açık/koyu aynı.
- 390×844: beş sütun yine yatay kaydırılır (beklenen), içerik 1140px → 1090px.
- Alt+← / → ile taşımada odak kartta; başlatma sorusu Esc ile kapanınca da kartta. "Tümünü göster" Enter ile çalışır.
- Typecheck geçti. Testler 1414'te 3 hata: `cards-api` file events (sandbox EMFILE), `card-work` worktree CLI (sandbox), `visual-editor` (tek başına çalışınca geçiyor).
- Bakılmayan: fareyle sürükle-bırak elle denenmedi (aynı yazma yolu). Görüntüler karta eklenmedi.

**QA: geçti** (commit `e5a8aa2` + test `c1b3366`; kartların kopyasında headless panel, 156 `done` kart)
- 1440×900, TR/EN, açık/koyu: alan 1144px, içerik 1144px; 1425px genişlikte (kaydırma çubuğu payı) 1129/1129. Beş sütun kaydırmasız.
- 390×844: sayfa taşmıyor, pano kendi içinde kayıyor.
- Taşınan kart hedefte ilk sırada ve görünür: Alt+→, Alt+← ("Sadece taşı"), fareyle sürükleme (sütunun başı, ortası, sonu), açık sütunun en alttaki kartı. Odak hepsinde kartta; soru Esc ile kapanınca da.
- "Tümünü göster" Enter ve Space ile açılıyor; odak 20. kartta, Tab 21.'ye gidiyor. Tam 20 kartta düğme yok.
- Typecheck geçti. Testler: 1416'da 1 hata, `cards-api` file events (sandbox EMFILE); öteki iki hata tekrarlamadı. Yeni test: `test/kanban-shown.test.ts`.
- Bakılmayan: canlı güncelleme (sandbox EMFILE), yani [[AD-040]]'taki bilinen sınır; "Taşı ve başlat" ile gerçek agent; ekran okuyucu.

- panel: review → done · work.merge · 2026-12-27 20:16
