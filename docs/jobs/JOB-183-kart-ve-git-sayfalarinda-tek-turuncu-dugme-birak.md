---
title: Kart ve Git sayfalarında tek turuncu düğme bırak
status: done
qa: passed
created: 2026-12-30
---

[[MD-041]]: sayfa başına en çok bir birincil (turuncu) düğme, dialog'lar hariç. [[JOB-150]] yalnız Komutlar, Agent & Skill ve bitmiş kartı kapsadı; QA'da kalanlar:

**Yeniden üretme**
1. Todo durumundaki bir iş kartını aç, gövdede bir şey değiştir: "Kaydet" ve "Başlat" birlikte turuncu.
2. Git sayfasında push edilecek commit ve stage'de dosya varken: "Push" ve "Commit" birlikte turuncu (`git/BranchBar.tsx`, `git/CommitBox.tsx`).
3. Yarım kalmış merge'ü olan kart sayfası: "Başlat" ve bitirme düğmesi birlikte turuncu olabilir (`work/CloseButton.tsx`; koddan okundu, denenmedi).

1 ve 2 için disabled olmayan hâli koddan çıkarıldı; kopya projede disabled hâlde iki birincil sınıf görüldü.

**Olması gereken:** her durumda sayfada tek turuncu düğme; hangisinin birincil kalacağı işte belirlenir.

- panel: todo → doing · kanban · 2026-12-31 13:30

**Sonuç** (branch `of/JOB-183`, commit yok)
- Üç durum da düzeltildi; öncelik sırası: [[AD-047]]. `docs/spec.md` güncellendi.
- Kopya projede görüntüyle: Git'te stage doluyken turuncu yalnız "Commit" (disabled hâli gri), boşken yalnız "Push". Todo kartta turuncu yalnız "Başlat", değişiklik varken yalnız "Kaydet" (DOM'dan okundu). Açık/koyu ve 1440/390 örneklendi, her birleşim değil.
- Disabled "Kaydet" `btn-primary` sınıfını taşımayı sürdürür; gri görünür, turuncu değil.
- Yarım kalmış merge'lü kart tarayıcıda denenmedi.
- typecheck geçti; `row-buttons` testine iki durum eklendi. Tam vitest sandbox'ta server testlerinde timeout/EMFILE verdi (değişen kodla ilgisi yok görünüyor, temiz HEAD ile karşılaştırılmadı).
- Kapsam dışı kalanlar: [[JOB-191]].

**QA: geçti** (2026-12-31)
- Üç yeniden üretme durumu da düzelmiş. Kopya projede gerçek panelde (headless; 1440×900 koyu, 390×844 açık) `.btn-primary` sayıldı:
  - Todo kart: temizken "Başlat" (yanında disabled, gri "Kaydet"), değişiklik varken yalnız "Kaydet".
  - Git: stage doluyken yalnız "Commit", boşken yalnız "Push".
  - Yarım kalmış discard'lı kart (developer denememişti): yalnız "Discard'ı bitir"; "Başlat" ikincil. Yarım merge tarayıcıda değil, testte denendi.
- Yeni test: `test/row-buttons.test.ts` (yarım kalan merge/discard, "Kaydet" varken ve yokken).
- typecheck geçti. vitest 1500/1502; kalan ikisinden `card-work` `dist` yokluğundandı, build sonrası geçti; `cards-api` sandbox'taki EMFILE.
- Not (hata sayılmadı, kural "en çok bir"):
  - `agent-decision` kartında ve bekleyen işi olmayan karar kartında hiç turuncu düğme yok; kaydedilmemiş değişiklik varken "Kaydet" de ikincil kalıyor.
  - Git'te stage doluyken History sekmesinde hiç turuncu yok ("Commit" gizli, "Push" ikincil); koddan okundu.
- İnceleme sayfası ve rollü kartlarda kalan çift turuncu durumlar zaten [[JOB-191]]'de.

- panel: review → done · work.merge · 2026-12-31 19:36
