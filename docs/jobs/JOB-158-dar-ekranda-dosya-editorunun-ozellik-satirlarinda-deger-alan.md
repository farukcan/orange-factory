---
title: Dar ekranda dosya editörünün özellik satırlarında değer alanını genişlet
status: done
created: 2026-12-27
---

[[JOB-156]] QA'sında görüldü; o işin kapsamı dışında (satır CSS'ine dokunmuyor).

**Adımlar**
1. Paneli 390×844'te aç, Dosyalar'a git.
2. `status`, `created`, `plan` alanları olan bir kart dosyası seç, "Editör" görünümüne geç.

**Olan:** özellik satırında etiket sütunu satırın çoğunu kaplıyor, değere yaklaşık 90px kalıyor. Tarih "27.12.2" diye kesiliyor, plan "PLAN-020" bile sığmıyor, başlık birkaç satıra bölünüyor.

**Olması gereken:** 390px'te tarih ve ilişki id'si tam okunur; başlık satırın genişliğini kullanır.

**Doğrulama:** açık ve koyu temada 390×844 ve 1440×900 görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-27 18:36

**Sonuç** (`of/JOB-158` worktree'si, commit edilmedi)

760px altında özellik satırında etiket değerin üstünde (`web/src/styles/files.css`, tek media kuralı). Neden: `minmax(96px, 180px)` etiket sütunu değerden önce 180px'e büyüyordu.

- 390×844: değer alanı ~90px → 291px; `created` ve `plan` id'si tam okunuyor. 1440×900'de düzen yan yana kalıyor (değer 571px).
- Ekran: geçici klonda, açık ve koyu, TR ve EN, iki boyutta DOM ölçümü (yatay taşma yok); göz kontrolü 390 koyu EN, 390 açık TR, 1440 açık TR. BrowserOS neo arka plan sekmesi.
- Typecheck temiz; test 1408/1409 (düşen: `cards-api` file events, sandbox `EMFILE`).

QA: geçti

- Diff: yalnız `web/src/styles/files.css`, tek media kuralı (commit edilmemiş; merge öncesi commit gerekir).
- Tek kullanımlık klonda zor bir kartla (boşluksuz uzun başlık ve alan adı, liste, checkbox, boş ve nested değer) ölçüm: 320 / 390 / 760 / 761 / 900 / 1100 / 1101 / 1440px, yatay taşma yok. 760 ve altında etiket değerin üstünde (390'da değer 291px, 320'de 221px), 761 ve üstünde yan yana (en dar 206px).
- 390px: tarih ve `plan` id'si tam okunuyor, başlık satırın genişliğini kullanıyor. Sayı alanına "abc" yazınca hata 320px'te değerin altında düzgün görünüyor.
- Görsel kontrol: 390×844 koyu TR ve açık EN, 320 koyu TR, 1440×900 açık EN ve koyu TR.
- Typecheck temiz, vite build alındı; test 1408/1409 (düşen `cards-api` file events: sandbox `EMFILE`, bu değişiklikle ilgisiz).
- Otomatik test eklenmedi: kural yalnız CSS, testlerde layout ölçen bir ortam yok.

- panel: review → done · work.merge · 2026-12-27 19:00
