---
title: Yeni kart formunda hata satırı kapanınca Oluştur tıklamasının kaybolmasını düzelt
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-007
---

[[JOB-071]] QA'inde bulundu. Küçük: ikinci tıklama çalışır, veri kaybı yok.

**Adımlar** (1280x800): Toplantılar → Yeni kart → yalnız başlığı doldur → Oluştur (`participants` hatası çıkar) → `participants`'a `qa` yaz →
kutudan çıkmadan Oluştur düğmesinin alt kenarına (son ~3 px) tıkla.

**Olan:** basınca kutu değerini bırakır, hata satırı kalkar, ortalanmış dialog kısalır ve düğme 10,5 px yukarı kayar. Fare bırakıldığında
düğmenin dışındadır: tıklama kaybolur, istek gitmez. Düğmenin üstü ve ortası çalışır.

**Olması gereken:** tek tıklama kartı oluşturur; düğme basılıyken yerinden oynamaz.

**Yer:** `web/src/styles/cards.css` `.dialog:has(> .new-card)` ya da `FieldInput`'un hata satırı (yeri hep ayrılabilir).

**Doğrulama:** aynı adımlar, düğmenin %10, %50 ve %90 yüksekliğinde birer kez.

**Yapılan** (2026-12-23): Oluştur bir kez reddedildikten sonra zorunlu alanların hata satırı yerini koruyor (`FieldInput` `errorRoom`), hata kalkınca
dialog kısalmıyor. İlk açılışta fazladan boşluk yok; retten sonra zorunlu alanların altında birer boş satır kalıyor.
- Tarayıcıda (derlenmiş arayüz, taklit API), düğmenin %10, %50 ve %90'ında: önce 10,5 px kayma ve %90'da istek yok; şimdi kayma 0, üçünde de tek istek. 390x700 de temiz.
- Typecheck ve build temiz, testler 693/695; kalan ikisi sandbox'tan (`listen EPERM`, `EMFILE`): merge'den önce sandbox dışında `npm test` çalıştırılmalı.

**QA** (2026-12-23): geçti. Aynı adımlar `HEAD` ve düzeltilmiş derlemede, tarayıcıda (gerçek arayüz, taklit API) çalıştırıldı.
- 1280x800, `HEAD`: basınca 10,5 px kayma, %90'da istek yok. Düzeltilmiş: kayma 0; %10, %50, %90'da birer istek, alanlar doğru.
- 390x700 ve 800x500: iki derlemede de kayma yok, her tıklamada tek istek.
- Tab ile çıkınca ve başlık yeniden boşaltılınca düğme yerinde kalıyor; boş başlıkta istek gitmiyor, odak hatalı alana dönüyor.
- Typecheck ve build temiz, testler yine 693/695 (`port.test.ts` ve sandbox'ın `EPERM`/`EMFILE` hataları). Sandbox dışında `npm test` hâlâ gerekli. Değişiklik henüz commit'lenmedi.

- panel: todo → doing · work.start · 2026-12-23 23:31
- panel: review → done · work.merge · 2026-12-24 01:11
