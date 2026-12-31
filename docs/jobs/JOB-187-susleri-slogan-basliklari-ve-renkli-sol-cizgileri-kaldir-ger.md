---
title: Süsleri, slogan başlıkları ve renkli sol çizgileri kaldır, geri gelmesini
  testle engelle
status: todo
created: 2026-12-31
---

Karar: [[MD-050]]. Kurallar: [[KNW-004]].

**Yapılacak**
- `components/ui.tsx`: `PageHead` başlığı menüdeki ad olsun; `Stat`'tan numara ve nokta, `SectionTitle`'dan harf kutusu kalksın. Kullanan bütün sayfalar ve `ContextModal` güncellensin, boşa düşen metinler `i18n`'den silinsin.
- Kart sınıfı ve oturum sayfasında bilgi taşıyan üst satır kalsın.
- `Sidebar.tsx`: `Sparkles` yerine başka ikon. `Bot` benzeri ikon Agent kararları'nda kullanılıyor, ayrı bir ikon seç.
- Sol çizgiler: `theme.css` `--active-mark` (`base.css`, `components.css`), `catalog.css` `.init-banner`, `cards.css` `.invalid-row`, `preview.css` `blockquote`, `session.css` `.tl-row-focus`, `.tl-bubble`, `.tl-out-error`, `.hit`. Odak satırı ve hata yine ayırt edilsin (tam çerçeve ya da zemin).
- Tek vitest (`test/theme-contrast.test.ts` gibi CSS okuyan): renkli ya da 2px+ sol çizgi, sol `inset` gölge ve `Sparkles` importu varsa düşer. Büyük harf, gradient ve yazı boyutu bu testte yok ([[HD-027]]).

**Kabul**
- [ ] Hiçbir sayfada numara, süs noktası, harf kutusu ya da slogan yok (TR ve EN).
- [ ] Koyu temada aktif menü ve sekme sol şerit olmadan ayırt ediliyor.
- [ ] Test, eski CSS'le düşüyor, yenisiyle geçiyor.

**Çakışma:** [[JOB-184]] aynı başlıklara dokunur, aynı anda yapılmasın.

**Doğrulama:** `just check`; açık ve koyu tema, 1440 ve 390px görüntü.
