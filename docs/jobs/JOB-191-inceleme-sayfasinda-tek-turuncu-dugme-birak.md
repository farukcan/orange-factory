---
title: İnceleme sayfasında tek turuncu düğme bırak
status: done
created: 2026-12-31
qa: passed
---

[[JOB-183]] sırasında koddan okundu, denenmedi. Kural: [[KNW-004]].

**Kalan durumlar**
- İnceleme sayfası: "Geri gönder" (not doluyken) ve merge birlikte turuncu (`work/SendBack.tsx`, `work/ReviewActions.tsx`); QA "failed" notu önceden doldurur.
- Rolü olan kart sayfası: bekleyen her "Panelde devam ettir" uyarısı ile "Karar ver" birlikte; süren toplantıda oturum görünümünün düğmeleri.
- Genel bakış ve Kararlar: her karar formunun "Karar ver" düğmesi birincil.

**Doğrulama:** her durumda sayfada en çok bir turuncu düğme; typecheck, testler, görüntü.

- panel: todo → doing · kanban · 2026-12-31 19:44

**Sonuç** (dal `of/JOB-191`, commit'lenmedi; düğme seçimi [[AD-052]])
- Typecheck geçti. Testler 1556/1557; kalan 1 (`cards-api` file events) sandbox'taki `EMFILE` izleme sınırından.
- Deneme klonunda Genel bakış, Kararlar, karar kartı, toplantı sınıfı ve inceleme (not boş / dolu) açık-koyu, 1440-390px'te sayıldı: hiçbirinde birden fazla etkin turuncu düğme yok.
- Denenmedi (gerçek oturum gerekir): izin istemi, devam ettir uyarısı, süren toplantı, Init sonucu.

**QA: geçti**
- Diff (commit'lenmemiş) üç kalan durumu karşılıyor; kalan `btn-primary` kullanımları tarandı.
- Typecheck geçti. Testler 1557/1558; kalan 1 yine `cards-api` file events (`EMFILE`).
- Test eklendi (`test/row-buttons.test.ts`): incelemede not doluyken yalnız "Geri gönder", boşken yalnız merge turuncu. `!noted` kaldırılınca test kalıyor.
- Deneme klonunda, oturum / izin / kapatma cevapları taklit edilerek sayfa başına en çok bir etkin turuncu düğme görüldü: Genel bakış (izin istemiyle), Kararlar (devam ettir uyarısıyla), kaydedilmemiş karar kartı, süren ve kapalı toplantı, kapalı oturum, inceleme (QA kaldı, conflict, yarım discard not boş / dolu), toplantı sınıfı, Init formu.
- Görüntüler yalnız koyu temada (1440 ve 390px) görüldü; açık temayı ben görmedim (renk şeması taklidi uygulanmadı). Düğme sınıfı temaya ve genişliğe bağlı değil.
- Denenmedi: gerçek Claude oturumu; Init sonucu ekranı (koddan okundu).

- panel: review → done · work.merge · 2026-12-31 22:47
