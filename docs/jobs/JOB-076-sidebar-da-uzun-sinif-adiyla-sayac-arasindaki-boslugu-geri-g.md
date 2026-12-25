---
title: Sidebar'da uzun sınıf adıyla sayaç arasındaki boşluğu geri getir
status: done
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

## Sonuç

`web/src/styles/base.css`: `.nav a`'ya 8 px `gap`; `+` sütunu 32 → 26 px (buton 28 → 24 px), böylece iki haneli sayaçta
"Toplantı kararları" kısalmadan sığıyor; sayaçlar daralmıyor (uzun adda rozetler alt satıra iniyordu).

Build'in CSS'i ve aynı markup'la hazırlanan statik sayfada, tarayıcıda 1280 px'te ölçüldü:

| Satır | Önce | Sonra |
|---|---|---|
| Toplantı kararları, 26 | 3 px | 9 px, ad tam |
| Toplantı kararları, 126 | 0 px | 8 px, ad `…` ile kısalıyor |
| Daha uzun ad, 26 | 0 px | 8 px, ad `…` ile kısalıyor |
| Daha uzun ad, 126 + iki rozet | 0 px, rozetler iki satır | 8 px, tek satır |

`+` klavye odağıyla belirince sayaç yerinden oynamadı. Çalışan panelde denenmedi: sandbox port açtırmıyor.
Typecheck ve build temiz. `npm test`'te port ve dosya izleme testleri sandbox sınırı yüzünden düşüyor (EPERM, EMFILE).

## QA

Geçti. Build'in CSS'i ve gömülü IBM Plex Mono ile statik sayfada, önce/sonra 16 satır yeniden ölçüldü:

- Boşluk her satırda en az 8 px: 126 ve 1000 kart, boşluksuz uzun ad, emoji ve önek ikonu, üç rozet, aktif satır, Oturumlar'ın üç sayacı. Yatay taşma yok.
- `+` odakla belirince hiçbir satırda ad ya da sayaç kaymadı; `+` sayacın üstüne binmiyor (2 px ara).
- "İnsan kararları" + bekleyen rozeti + 26: ad `…` ile kısalıyor (3 px eksik); önceden rozet alta iniyor, satır 38 yerine 60 px oluyordu.
- Typecheck ve build temiz; `npm test` 692 geçti, 2 düştü (port açma EPERM, dosya izleme EMFILE).

Otomatik test eklenmedi: düzen ölçmek gerçek tarayıcı ister, test paketinde yok. Çalışan panelde ve dokunmatik ekranda denenmedi.

- panel: todo → doing · work.start · 2026-12-23 23:32
- panel: review → done · work.merge · 2026-12-24 01:12
