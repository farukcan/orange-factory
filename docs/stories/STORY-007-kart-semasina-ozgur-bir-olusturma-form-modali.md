---
title: Kart oluştururken alanlarını ve gövdesini de doldururum
status: todo
created: 2026-12-23
feature: FEAT-011
---

Panel kullanıcısı olarak, yeni kart açarken sınıfın kendi alanlarını ve gövdesini aynı formda doldurmak istiyorum; önce başlıkla açıp sonra kartı yeniden düzenlemek istemiyorum.

Kurallar: [[MD-025]]. İşler: [[JOB-070]], [[JOB-071]]; önkoşul [[JOB-068]].

## Kabul ölçütleri

- [ ] Form sınıfın şemasından çıkar: başlık, zorunlu alanlar, isteğe bağlı alanlar, gövde. Rollü sınıflarda (AD, MD, HD, MTG) yalnız zorunlu alanlar sorulur.
- [ ] Varsayılan değerler dolu gelir; zorunlu alanlar yazıyla işaretlidir; ilişki alanı kart seçicidir.
- [ ] Gövde markdown olarak yazılır, Önizleme'ye geçilebilir.
- [ ] Doldurulabilen zorunlu alan boşsa kart oluşmaz ve hata o alanın altında görünür. HD `options` salt okunurdur, oluşturmayı engellemez.
- [ ] Kart tek seferde tüm alanları ve gövdesiyle yazılır; id'yi ve `created`'ı server verir.
- [ ] Oluşturma başarısız olursa form açık kalır, girilenler korunur, yarım dosya kalmaz.
- [ ] Dolu form yanlışlıkla (Esc, arka plan, İptal) kapanmaz, önce sorulur.
- [ ] `card new` komutu ve toplantı başlatma eskisi gibi çalışır.

## Kapsam dışı

HD `options` için satır düzenleyici, sınıfa özel gövde şablonu, gövdede görsel editör ([[STORY-008]] ile gelir).

## İlk istek

> kart şemasına özgür bir oluşturma form modali görmek istiyorum. şuan sadece title girilen bir modal-form var. kartın şemasına özgü değişmiyor. kartın propertyleride orada olmalı. hatta body'si içinde bir markdown editör area olmalı.
