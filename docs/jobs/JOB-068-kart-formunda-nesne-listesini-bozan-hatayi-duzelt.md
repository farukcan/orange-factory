---
title: Kart formunda nesne listesini bozan hatayı düzelt
status: done
created: 2026-12-23
plan: PLAN-016
---

`web/src/cards/FieldInput.tsx` her `array` alanını virgüllü metin kutusu yapıyor. HD `options` nesne listesi olduğu için, kutu düzenlenip çıkılınca nesneler düz metne dönüyor ve karar kartı bozuluyor. Hata koddan okundu, çalıştırılarak üretilmedi.

## Yapılacaklar

1. Önce hatayı gösteren test.
2. Nesne içeren liste (şemada `items.type: object` ya da değerde nesne) bugünkü nesne alanı gibi salt okunur görünsün, "Ham'da düzenle" ipucuyla ([[MD-025]]).
3. Düz metin listeleri (ör. toplantıda `participants`) aynı çalışsın.

**Doğrulama:** test geçiyor; tarayıcıda bir HD kartında başka bir alan değiştirilip kaydedilince `options` aynı kalıyor.

## Sonuç

- Nesne listesi formda salt okunur; değer henüz yoksa da öyle. Düz metin listesi virgüllü kutuda kaldı.
- `test/field-input.test.ts`: eski kodda 3 nesne testi kırılıyor, yeni kodda 5 testin hepsi geçiyor.
- [[HD-012]] metninde `priority` formun kullandığı `withFields` ile değiştirildi: `options` aynı kaldı (geçici test, repoda yok).
- Tekrar kontrol (geçici test, repoda yok): 12 HD ve 6 MTG kartının kopyasında `priority` / `max_rounds` değiştirilip panelin kaydetme API'siyle yazıldı. Diskte yalnız o alan değişti, `options`, `participants` ve gövde aynı kaldı.
- Tam koşuda `cards-api` (`EMFILE`) ve `port` (`listen EPERM`) testleri sandbox'ta kırılıyor; bu değişiklik olmadan da kırılıyor.

**Tarayıcı denemesi (BrowserOS neo) geçti.** Sandbox port açtırmadığı için (`listen EPERM 127.0.0.1`) panel yerine worktree'nin derlenmiş arayüzü `file://` ile açıldı; `/api/cards` ve dosya cevapları gerçek server kodundan önceden alındı, kaydetme isteğini sayfadaki bir taklit karşıladı.

- [[HD-012]]: `options` salt okunur, ipucu "Edit in the Raw tab". `priority` değiştirilip kaydedildi: kaydedilen metin `priority` dışında diskteki dosyayla birebir aynı (SHA-256), Ham'da `options` duruyor.
- [[MTG-006]]: `participants` virgüllü kutuda "developer, qa" yapılıp kaydedildi, düz metin listesi olarak yazıldı.
- Denenmedi: çalışan panelde tek akışta kaydetme (arayüz ve server yazması ayrı ayrı denendi).

- panel: todo → doing · work.start · 2026-12-23 18:01
- panel: review → done · work.merge · 2026-12-23 18:10
