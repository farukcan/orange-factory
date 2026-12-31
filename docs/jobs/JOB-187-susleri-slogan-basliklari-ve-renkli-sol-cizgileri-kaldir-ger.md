---
title: Süsleri, slogan başlıkları ve renkli sol çizgileri kaldır, geri gelmesini testle engelle
status: done
created: 2026-12-31
qa: passed
---

Karar: [[MD-050]]. Kurallar: [[KNW-004]].

**Yapılacak**
- `components/ui.tsx`: `PageHead` başlığı menüdeki ad olsun; `Stat`'tan numara ve nokta, `SectionTitle`'dan harf kutusu kalksın. Kullanan bütün sayfalar ve `ContextModal` güncellensin, boşa düşen metinler `i18n`'den silinsin.
- Kart sınıfı ve oturum sayfasında bilgi taşıyan üst satır kalsın.
- `Sidebar.tsx`: `Sparkles` yerine başka ikon. `Bot` benzeri ikon Agent kararları'nda kullanılıyor, ayrı bir ikon seç.
- Sol çizgiler: `theme.css` `--active-mark` (`base.css`, `components.css`), `catalog.css` `.init-banner`, `cards.css` `.invalid-row`, `preview.css` `blockquote`, `session.css` `.tl-row-focus`, `.tl-bubble`, `.tl-out-error`, `.hit`. Odak satırı ve hata yine ayırt edilsin (tam çerçeve ya da zemin).
- Tek vitest (`test/theme-contrast.test.ts` gibi CSS okuyan): renkli ya da 2px+ sol çizgi, sol `inset` gölge ve `Sparkles` importu varsa düşer. Büyük harf, gradient ve yazı boyutu bu testte yok ([[HD-027]]).

**Kabul**
- [x] Hiçbir sayfada numara, süs noktası, harf kutusu ya da slogan yok (TR ve EN).
- [x] Koyu temada aktif menü ve sekme sol şerit olmadan ayırt ediliyor.
- [x] Test, eski CSS'le düşüyor, yenisiyle geçiyor.

**Çakışma:** [[JOB-184]] aynı başlıklara dokunur, aynı anda yapılmasın.

**Doğrulama:** `just check`; açık ve koyu tema, 1440 ve 390px görüntü.

- panel: todo → doing · kanban · 2026-12-31 13:31

**Sonuç** ([[AD-049]])
- Kod `of/JOB-187` dalında, commit edilmedi. Typecheck ve build geçti; `test/visual-rules.test.ts` eski CSS'te 7 hata verdi, yenisinde geçti.
- Tam vitest: yalnız sandbox (`EMFILE`, dosya izleme) ve yük altında timeout hataları; `test/merge.test.ts` tek başına geçti.
- Görüntü: koyu 1440px (Harcama), açık 1440px (oturum, kart), açık 390px (Genel bakış). Koyu 390px, Init bandı, geçersiz kart satırı, arama sonucu ve alıntı görüntüyle denenmedi.

**QA: geçti**
- Başlık, numara, nokta, harf kutusu: TR ve EN'de panel sayfaları tarandı, hiçbiri yok; kart sınıfı ve oturum sayfasında üst satır duruyor. Silinen `i18n` anahtarlarını kullanan yer kalmadı.
- Koyu tema: aktif menü (1440 ve 390px) ve sekme tam çerçeveyle ayırt ediliyor.
- Test: eski CSS'te 7 hata, yenisinde geçiyor. İki delik kapatıldı (`border-inline`, 4 değerli `border-width`); `test/visual-rules.test.ts` artık 21 test.
- Görüntü: koyu 390px (Genel bakış, Harcama, menü, kart, oturum), Init bandı, geçersiz kart satırı, alıntı. Odak satırı, mesaj balonu, araç hatası ve arama sonucu sandbox'ta canlı açılamadı (`EMFILE`); derlenmiş CSS ve elle yazılmış markup ile iki temada bakıldı.
- Typecheck ve build geçti; vitest 1520/1521 (tek hata sandbox'ın `EMFILE` sınırı: `cards-api.test.ts` dosya izleme). Build, `node_modules` bağlantısı yüzünden `--configLoader runner` ile alındı.
- Not (hata sayılmadı): durum satırı ve Context analizi penceresinde model adının önünde `✦` karakteri duruyor. Kabul maddelerinde yok; [[KNW-004]]'teki "sparkle ikonu"na sayılacaksa ayrı iş.
- Değişiklikler hâlâ commit edilmedi.

- panel: review → done · work.merge · 2026-12-31 19:36
