---
title: M5 önceliği
status: done
created: 2026-12-14
participants:
  - architect
  - developer
  - product-manager
max_rounds: 2
session: 75b20848-6770-4754-b633-8759ad76b738
---

M4'ten sonra sırada hangi özellik olmalı? Adaylar: (a) paneli npm paketi olarak yayımlama ve sürümleme, (b) kart görünümleri (kanban/tablo) iyileştirmeleri, (c) oturumlar arası arama. Ürün değeri, risk ve maliyet açısından değerlendirin; bir öneri ve sıralama çıkarın. Son seçim insanın: gerekiyorsa insan kararı açın.

## Tutanak

### Tur 1

**architect:** (a) > (b) > (c). Önce M4 bitmeli. `npx -y github:farukcan/orange-factory` komutu template'lerde ve `CARD_NEW_RULE`'da sabit; her init yeni projeye kopyalıyor, geçiş maliyeti büyüyor. github kurulumu `prepare` build çalıştırıyor, sürüm pin'i yok. Ucuz ilk adım: template'lerde `{{cli}}` değişkeni. (c) spec'te yok, transcript'ler büyük (2,7 GB), kapsamı belirsiz. M4 güncelleme akışı allow rule ve CLAUDE.md bloğunu kapsamıyor.

**developer:** (a) > (c) > (b). (a) maliyet S-M: `files`/`bin` hazır, npm'de ad boş; eksik LICENSE, `--version`, komut referansları. (c) M-L: full-text için yeni route ve büyük taramalar. (b) S, somut şikayet yok. Kaygı: publish geri alınması zor, allow rule versiyonsuz uzak kodu sorusuz çalıştırıyor, pinning kararı şart.

**product-manager:** (a) > (c) > (b). (a) en küçük haliyle: prebuilt `dist`, git tag, 0.x semver. (c) "X'e hangi oturumda karar verildi?" sorusunu cevaplar, ilk sürüm yalnız başlık ve kullanıcı mesajları. (b) filtre, sort, drag zaten var; kalanlar (IDEA-004) filler. Komut değişirse kurulu projelerdeki allow rule bozulur.

### Tur 2

**architect:** (a) > (c) > (b) görüşüne katıldı; (c) dar kapsamla ve spec'le. M5: `{{cli}}`, `LICENSE`, `--version`, 0.x publish, git tag, geçiş. Eski `github:` allow rule silinsin. Pin insana; önerisi exact pin.

**developer:** (c) > (b) kalıyor. M5 minimumuna geçiş dahil; `{{cli}}` şart değil, eski rule kalabilir. Pin insana; önerisi `@0`.

**product-manager:** (c) > (b), ikisi de M5'e girmesin; (c) önce IDEA kartı ve researcher spike. Geçiş M5'te. Pin insana; önerisi exact pin.

## Sonuç

**Karara bağlananlar:**

- [[MD-001]]: M5, M4 kapanmadan başlamayacak.
- [[MD-002]]: npm yayını seçilirse M5 en küçük kapsamda, geçiş dahil.
- [[MD-003]]: arama spec'siz başlamayacak, kart görünümleri milestone olmayacak.

**İnsanı bekleyenler:**

- [[HD-001]]: M5'te ne yapılsın? Öneri: npm yayını.
- [[HD-002]]: Sürüm pin'i. Öneri: exact pin.

**Açık:** Eski `github:` allow rule'un silinmesi (yayın spec'inde).
