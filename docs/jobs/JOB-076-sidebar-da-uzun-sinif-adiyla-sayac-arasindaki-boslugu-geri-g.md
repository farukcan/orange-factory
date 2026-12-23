---
title: Sidebar'da uzun sınıf adıyla sayaç arasındaki boşluğu geri getir
status: todo
created: 2026-12-23
plan: PLAN-016
story: STORY-006
---

[[JOB-069]] doğrulanırken bulundu. Görsel ve küçük; [[JOB-069]]'un merge'ini engellemez.

**Tekrar:** masaüstü genişlikte (1280 px) sidebar'da "Toplantı kararları" satırına bak; sınıfta iki haneli kart sayısı olsun.

**Olan:** ad ile sayaç arasında 3 px kalıyor, "KARARLARI26" gibi okunuyor. [[JOB-069]]'dan önceki padding ile 15 px'ti:
`+` sütunu için `.nav a` sağ padding'i 20 px'ten 32 px'e çıktı (`web/src/styles/base.css`). Daha uzun adda boşluk 0'a iner.

**Olması gereken:** ad ile sayaç her zaman ayrı okunur; sığmayan ad `…` ile kısalır.

## Yapılacaklar

1. `.nav a`'ya en az 8 px `gap` ver ya da `+` sütununu daralt.

**Doğrulama:** "Toplantı kararları" ve daha uzun adlı bir sınıfta boşluk en az 8 px; `+` belirince sayaç kaymaz.
