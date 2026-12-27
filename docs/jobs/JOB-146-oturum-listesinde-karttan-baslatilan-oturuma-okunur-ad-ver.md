---
title: Oturum listesinde karttan başlatılan oturuma okunur ad ver
status: done
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-039]]. Toplantı: [[MTG-010]].

**Sorun:** ad olarak ilk mesaj görünüyor: "Do the work on card JOB-137: /Users/…", üç satır.

**Yapılacak**
- Ad sırası `custom ?? ai ?? prompt` (`server/transcripts/title.ts`). Son basamakta, oturum bir kartın worktree'sindeyse ve prompt o kartın id'sini içeriyorsa ad "JOB-137 · kart başlığı" olsun. Transcript'e yazma.
- Öteki uzun adlar iki satıra kısalsın, tamamı `title`'da kalsın.
- Oturumlar'da durum süzgeci aramayla aynı satıra girsin.

**Kabul**
- [x] Liste, kart sayfası, Harcama ve sidebar aynı adı gösterir; eski oturumlar da düzelir.
- [x] Elle verilen ad değişmez.
- [x] Kart index'i liste başına en çok bir kez okunur; liste süresi önce/sonra ölçülüp buraya yazılır.

**Sonuç (2026-12-27):** adlandırma sunucuda değil arayüzde ([[AD-037]]). Gerçek projede ~230 oturum, sıcak liste süresi: önce ~54 ms, sonra ~48 ms. Sunucuda index okuyan ilk deneme ~250 ms idi, bırakıldı. Kart index'i için listeye ek okuma yok.

Görüntüler geçici klonda, sahte oturumlarla alındı (açık/koyu, TR/EN, 1440 ve 390): süzgeç arama ile aynı satırda, ad en çok iki satır. Sidebar ve Genel bakış canlı oturumla denenmedi (aynı veri kaynağı). Typecheck temiz; testlerde sandbox'a bağlı EMFILE / CLI hataları var. Değişiklik commit edilmedi.

**Bilinen sınır:** ana klasörde başlatılan oturumun kartı bilinmiyor, adı kısaltılmış mesaj kalır.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · kanban · 2026-12-27 17:10

## QA

**Denendi (2026-12-27, commit edilmemiş diff):** typecheck temiz; tüm testlerde 1261/1262 geçti (kalan `cards-api` "file events": sandbox `EMFILE`), sonrasında `card-name.test.ts`'e bir kenar testi eklendi (index yok, kart yok ya da başlıksız). Panel sahte `HOME` ve dört sahte oturumla, worktree'si silinmiş kartlar dahil, 1440 ve 390'da denendi (BrowserOS neo).

- Liste, Harcama, kart sayfası, oturum sayfası ve sekme başlığı aynı kart adını gösteriyor; eski (worktree'si silinmiş) oturumlar da. Sidebar ve Genel bakış canlı oturum olmadığı için yalnız koddan kontrol edildi (aynı kaynak).
- `custom-title` değişmiyor; ana klasördeki oturum kısaltılmış mesajla kalıyor.
- Uzun ad iki satırda kesiliyor, tamamı `title`'da; süzgeç arama ile aynı satırda; sayfa yatay taşmıyor.
- Kart index'i için sunucuda ek okuma yok (koddan). Süre ölçümü yeniden yapılmadı.

**Not (kabulü bozmaz):** aynı kartın birkaç oturumu (geliştirme, QA) listede aynı adı alır. "Yeniden adlandır" alanı kart adıyla dolu gelir; değiştirmeden onaylanırsa o ad transcript'e `custom-title` olarak yazılır.

QA: geçti

- panel: review → done · work.merge · 2026-12-27 17:51
