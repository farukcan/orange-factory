---
title: "sol sekmede kartlar için işlevsel ve karta özel sayaç (bildirim badge) görmeliyim"
status: done
created: 2026-12-16
---
sol sekmelerde her kart için toplam kart sayısı, bir de index.yml e bir prop eklenmeli o propa bakarak bildirim badgeleri gözükmeli. şuan bildirim badgesi turuncu olarak hatalıları sayıyırr. bu badge kalacak ama kırmızı olacak, ona ek olarak turuncu ve kartta index.ymlden belirlenen bir sayaç daha eklenecek.

## Kabul ölçütleri

- [x] Sidebar'da her sınıfın toplam kart sayısı görünür.
- [x] Geçersiz kart sayısı ve sınıf hatası (`!`) badge'leri kırmızı (tablo hücresindeki geçersiz badge de).
- [x] `index.yaml`'da opsiyonel `badge: {field, values}`: `field` değeri `values`'tan biri olan kartlar turuncu sayaçta; 0 ise görünmez.
- [x] `field` enum değilse ya da değer enum'da yoksa sınıf hatalı; akış sayfasında silinen aşama `badge`'den de düşer.
- [x] Şablonlar (en, tr) ve bu projenin sınıfları: stories/jobs/specs `review`, ideas `new`, meetings `running`.

- panel: todo → doing · work.start · 2026-12-21 00:53
- panel: doing → review · work.review · 2026-12-21 01:05
- panel: review → done · work.merge · 2026-12-21 01:10
