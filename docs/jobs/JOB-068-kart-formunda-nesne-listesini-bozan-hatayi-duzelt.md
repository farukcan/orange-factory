---
title: Kart formunda nesne listesini bozan hatayı düzelt
status: todo
created: 2026-12-23
plan: PLAN-016
---

`web/src/cards/FieldInput.tsx` her `array` alanını virgüllü metin kutusu yapıyor. HD `options` nesne listesi olduğu için, kutu düzenlenip çıkılınca nesneler düz metne dönüyor ve karar kartı bozuluyor. Hata koddan okundu, çalıştırılarak üretilmedi.

## Yapılacaklar

1. Önce hatayı gösteren test.
2. Nesne içeren liste (şemada `items.type: object` ya da değerde nesne) bugünkü nesne alanı gibi salt okunur görünsün, "Ham'da düzenle" ipucuyla ([[MD-025]]).
3. Düz metin listeleri (ör. toplantıda `participants`) aynı çalışsın.

**Doğrulama:** test geçiyor; tarayıcıda bir HD kartında başka bir alan değiştirilip kaydedilince `options` aynı kalıyor.
