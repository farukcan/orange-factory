---
title: Yeni kart formunda hata satırı kapanınca Oluştur tıklamasının
  kaybolmasını düzelt
status: todo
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
