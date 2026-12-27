---
title: Menü sayfalarında numara yerine ikon göster
status: done
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-041]]. Toplantı: [[MTG-010]].

**Yapılacak**
- `components/Sidebar.tsx`: `ITEMS`'a ikon alanı; numara yerine ikon. Boyut ve boşluk kart sınıflarındaki gibi (`cards/ClassNav.tsx`).
- `lucide-react`'ten adlı import, 14px, `aria-hidden`.
- `PageHead`'de sayfa numarası (`00`-`10`) kalksın, yalnız ad kalsın. Kart sınıfı sayfasındaki önek (`JOB / docs/jobs`) kalır.
- Harcama ve Genel bakış'taki sayı kutularının `01 / Toplam` numaraları kapsam dışı.
- `docs/spec.md`'deki "sidebar 09" ifadesini ve Sidebar'ın "numbered pages" yorumunu düzelt.

| Sayfa | İkon |
|---|---|
| Genel bakış | `LayoutDashboard` |
| Kararlar | `Scale` |
| Oturumlar | `SquareTerminal` |
| Agent & Skill | `Sparkles` |
| Dosyalar | `Folder` |
| Git | `GitBranch` |
| Harcama | `Coins` |
| Hesaplar | `CircleUser` |
| Akış | `Workflow` |
| Komutlar | `Play` |

`Bot` ve `MessagesSquare` kullanılmadı: Agent kararları ve Toplantılar sınıflarının ikonu.

**Sıra:** [[JOB-152]] merge edildikten sonra, [[JOB-151]]'den önce; üçü de sidebar'a dokunur.

**Kabul**
- [x] Menüde ve sayfa başlıklarında `01 /` biçiminde numara kalmaz.
- [x] Menü ikonları ve adları kart sınıflarınınkiyle aynı hizada; `+` ve sayaçlar yerinde.
- [x] Ekran okuyucu yalnız sayfa adını (ve sayacı) okur.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-27 15:18

## Sonuç (2026-12-27)

Branch `of/JOB-159`, commit'lenmedi. Sidebar'da ikonlar, sayfa başlıklarında yalnız ad (`PageHead`'in `index` prop'u kalktı);
`docs/spec.md`, `README.md` ve iki docstring'deki sayfa numaraları da silindi.

**Doğrulandı:** typecheck, build, 1256/1257 test (tek hata: sandbox'ta dosya izleyici `EMFILE`). Önce/sonra paneller iki tema,
TR/EN, 1440×900 ve 390×844'te ölçüldü: menü ve sınıf satırlarının ikon/ad hizası aynı; görüntülerin bir kısmı gözle incelendi.
Erişilebilirlik ağacında link adı yalnız sayfa adı (ve sayaç).

**Sıra uyarısı:** [[JOB-152]] henüz merge edilmeden yapıldı; `Sidebar.tsx`, `ui.tsx` ve `docs/spec.md`'de küçük merge
çakışması beklenir. `Count` bileşeni kalır, ikonlu `nav-class` span'i ve `PageHead`'in yeni imzası birlikte alınır.

**Not:** `browseros-neo` headless değil; sandbox Chromium açtırmadı, görüntüler arka plan sekmesinde alındı.

## QA (2026-12-27)

QA: geçti

- **Numara:** menüdeki 10 sayfa linkinde ve 11 sayfa başlığında (Init dahil) `0N /` yok; kart sınıfı öneki (`KNW / docs/knowledge`) duruyor.
- **Hiza:** 1440×900 ve 390×844, açık/koyu, TR/EN: tüm menü satırlarında ikon x=20, ad x=42, satır yüksekliği 38, ikon 14px;
  `+` sayaca binmiyor, yatay taşma yok. Git sayacı (12) yerinde.
- **Ekran okuyucu:** erişilebilirlik ağacında link adı yalnız sayfa adı.
- **Test:** typecheck, build, 1256/1257 (tek hata sandbox'ta `EMFILE`). Eklenen `test/sidebar-icons.test.ts` (commit'lenmedi) geçiyor.

Bakılmadı: canlı oturum ve bekleyen karar sayaçları (demo'da yoktu), gerçek ekran okuyucu, headless tarayıcı (BrowserOS neo arka plan sekmesi kullanıldı).
`Toplantı kararları` sınıf adı 1440px'te kırpılıyor; değişiklikten önce de öyle.

- panel: review → doing · work.send_back · 2026-12-27 17:05
- panel: doing → review · work.review · 2026-12-27 17:05

## QA — `main` merge'ü sonrası (2026-12-27)

QA: geçti

`877b981` (JOB-151 dahil `main`) yeniden denetlendi; tek çakışma `Sidebar.tsx` import satırıydı, doğru çözülmüş.

- **Numara:** 10 menü linkinde ve bakılan 12 sayfa başlığında `0N /` yok; `JOB / docs/jobs` öneki duruyor.
- **Hiza:** 1440×900 ve 390×844 (menü açık), TR/EN: sayfa ve sınıf satırlarında ikon x=20, ad x=42, ikon 14px; kırpılma, yatay taşma yok. İki tema görüntüyle bakıldı.
- **`+`:** JOB-151 gereği hover/klavye odağında görünür; odakta satırında, yerinde.
- **Ekran okuyucu:** erişilebilirlik ağacında link adı yalnız sayfa adı.
- **Test:** typecheck, build, 1259/1260 (tek hata sandbox'ta `EMFILE`); `test/sidebar-icons.test.ts` geçiyor (artık commit'li).

Bakılmadı: dolu Git/oturum/karar sayaçları (kopya projede hepsi 0), gerçek ekran okuyucu, headless tarayıcı (BrowserOS neo arka plan sekmesi).

- panel: review → doing · work.send_back · 2026-12-27 17:12
- panel: doing → review · work.review · 2026-12-27 17:13

## QA — JOB-152 merge'ü sonrası (2026-12-27)

QA: geçti

`48e7ec0` (JOB-152 dahil `main`) denetlendi; `Sidebar.tsx`'te ikonlar ile `aria-current` ve `Count` birlikte duruyor.

- **Numara:** 10 menü linkinde ve 13 sayfa başlığında `0N /` yok; `JOB / docs/jobs` öneki duruyor.
- **Hiza:** 1440×900 (EN) ve 390×844 (TR, koyu, menü açık): sayfa ve sınıf satırlarında ikon x=20, ad x=42; kırpılma ve yatay taşma yok. Açık tema görüntüyle bakıldı.
- **Sayaç:** dolu Git ve sınıf sayacı yerinde.
- **Ekran okuyucu:** erişilebilirlik ağacında link adı sayfa adı; Git'te ek olarak sayaç cümlesi ("1 uncommitted file(s)").
- **Test:** typecheck, build, 1261/1262 (tek hata sandbox'ta `EMFILE`). `main`'in son commit'i (JOB-160) çakışmasız merge olur (`git merge-tree`).

Bakılmadı: canlı oturum, izin ve karar sayaçları, gerçek ekran okuyucu, headless tarayıcı (BrowserOS neo arka plan sekmesi).

- panel: review → done · work.merge · 2026-12-27 17:49
