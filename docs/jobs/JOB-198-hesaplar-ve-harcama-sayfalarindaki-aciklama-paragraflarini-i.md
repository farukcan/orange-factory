---
title: Hesaplar ve Harcama sayfalarındaki açıklama paragraflarını "?" içine al
status: done
qa: passed
created: 2026-12-31
---

QA [[JOB-188]] sırasında gördü. [[KNW-004]]: "sayfada paragraf yok; gerekiyorsa '?' içinde".

**Tekrar:** panelde Hesaplar'ı aç (başlığın altında `accountsNote` paragrafı); Harcama'yı aç (en altta `costSource` paragrafı).
**Olan:** açıklama sayfada düz paragraf.
**Olması gereken:** `components/ui.tsx` `Help` ile "?" içinde ([[AD-053]]).

**Doğrulama:** TR ve EN; açık ve koyu tema, 1440 ve 390px; "?" klavyeyle açılıp kapanıyor.

- panel: todo → doing · kanban · 2026-12-31 22:52

**Yapılan:** iki paragraf da sayfa başlığındaki `Help` "?" içine alındı; düğme etiketleri `accountsHelp` ve `costHelp` (TR + EN). Değişiklik `of/JOB-198` worktree'sinde, commit edilmedi.

- typecheck geçti. Testlerden yalnız `cards-api` (`EMFILE`, sandbox watcher limiti) düşüyor; değişiklik olmadan da düşüyor. `card-work` ve `merge` tam koşuda 5 sn zaman aşımına takıldı, ayrı koşuda geçti.
- Boş test projesinde TR/EN × açık/koyu × 1440/390px denendi: "?" Enter ve Space ile açılıyor, Esc ve Space ile kapanıyor, yatay kaydırma yok.
- Gerçek hesap ve oturum verisiyle denenmedi.

QA: geçti

- Diff: iki paragraf sayfadan kalkmış, `PageHead` içindeki `Help` "?" içinde; `accountsHelp` / `costHelp` TR + EN var. Kapsam dışı değişiklik yok.
- Sahte `HOME` ile (biri çok uzun adlı 2 hesap, `cost-state` satırlı 2 oturum) headless denendi: Hesaplar + Harcama × TR/EN × açık/koyu × 1440/390px. 16 kombinasyonun hepsinde "?" kapalı başlıyor; Enter ve Space açıyor; Esc, Space ve dışarı tıklama kapatıyor; Esc sonrası focus düğmede; `aria-label` doğru; yatay kaydırma yok.
- typecheck ve build geçti. Test: 1592 geçti, 1 beklenen hata, 1 düştü (`cards-api`, `EMFILE`: sandbox watcher limiti; bu işle ilgisiz).
- Otomatik test eklenmedi: repoda UI component test altyapısı yok.
- Denenmedi: gerçek limit çubukları (giriş yapılmış hesap) ve gerçek oturum verisi.

- panel: review → done · work.merge · 2026-12-31 23:08
