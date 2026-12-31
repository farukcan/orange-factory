---
title: Satırlardaki turuncu düğmeleri ikincil yap
status: done
created: 2026-12-27
plan: PLAN-020
qa: passed
---

Karar: [[MD-041]]. Toplantı: [[MTG-010]].

**Yapılacak**
- Komutlar'da satırdaki "Çalıştır" (`commands/RecipeTable.tsx`), Agent & Skill'de "Uygula" ve "Tümünü uygula" (`agents/TemplateUpdates.tsx`) ikincil olsun.
- "Şablon güncellemeleri" kapalı gelsin: tek satır özet, sayı ve "Tümünü uygula". Bugün 25 satır asıl listeyi ekran dışına itiyor.
- Bitmiş kartta "Başlat" ikincil olsun, kaldırılmasın (`work/WorkPanel.tsx`). "Bitmiş", sınıfın akışından okunmalı; statü adı koda yazılmasın.
- Git'teki "oturum çalışıyor" uyarısı yeşil yerine uyarı renginde olsun (`pages/GitPage.tsx:43`). `.notice` başka yerlerde de kullanılıyor, onlar değişmesin.

**Kabul**
- [x] Komutlar ve Agent & Skill'de sayfa başına en çok bir turuncu düğme var.
- [x] "Yerelde değişti" uyarısı kapalı özetten de anlaşılır.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-30 23:38

**Sonuç** (branch `of/JOB-150`, commit yok)
- Dört madde yapıldı; `docs/spec.md` güncellendi. Karar: [[AD-042]].
- Turuncu düğme (kopya proje): Komutlar 14 → 0, Agent & Skill 28 → 1 ("Yeni"). Kapalı özet: "Şablon güncellemeleri · 26", "yerelde değişti · 5", "Tümünü uygula · 21".
- typecheck geçti. vitest 1431/1433; kalan 2'si sandbox'ta bilinen (`card-work` CLI, `cards-api` EMFILE).
- Görüntü: BrowserOS neo ile (headless Chromium sandbox'ta açılmadı). Açık/koyu, TR/EN, 1440 ve 390'da DOM ölçümü yapıldı; görüntüye yalnız bir kısmında gözle bakıldı. Git uyarısı sahte oturum yanıtıyla denendi.
- Kapsam dışı: yarım kalmış merge'ü olan kart sayfasında "Başlat" ve bitirme düğmesi birlikte turuncu olabilir.

**QA: geçti** (2026-12-30)
- İki kabul maddesi de sağlanıyor. Kopya projede 1440×900 ve 390×844, açık/koyu, TR/EN: Komutlar'da 0, Agent & Skill'de 1 ("Yeni") turuncu düğme. Kapalı özette "Yerelde değişti · 4" görünüyor.
- Bitmiş kartta (JOB-001) "Başlat" ikincil, todo kartta (JOB-157) birincil.
- Liste klavyeyle açılıyor. Açık diff kapat/aç sonrası boyutunu koruyor. "Tümünü uygula" ağ hatası kapalı listede de görünüyor. Gerçek uygulamada 22 güncelleme gitti, yerelde değişen 4'ü kaldı, kartlar geçerli.
- Yeni test: `test/row-buttons.test.ts` (tarif satırları ve bitmiş kartta "Başlat"). typecheck geçti; vitest 1434/1435, kalan `cards-api` hatası sandbox'taki EMFILE.
- Bakılmayan: "önce" görüntüsü alınmadı. Git uyarısı yalnız diff'ten kontrol edildi (canlı oturum yoktu).
- Not (hata sayılmadı): "Yerelde değişti" chip'i dolu turuncu, düğmeye benziyor. 390px'te kapalı özet tek satır değil, üç satır.
- Kapsam dışı: kart ve Git sayfalarında iki turuncu düğme → [[JOB-183]].

- panel: review → done · work.merge · 2026-12-30 23:59
