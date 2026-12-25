---
title: Başlat dialog'unda worktree'ye gelmeyecek dosyaları listele
status: done
created: 2026-12-24
plan: PLAN-017
---

Kaynak fikir: [[IDEA-006]], daraltılmış kapsam: [[MD-030]].

Yeni worktree açılırken dialog bugün yalnız "commit'lenmemiş değişiklikler gelmez" diyor; hangileri olduğunu söylemiyor.

## Yapılacaklar

1. Ana klasördeki commit'lenmemiş dosyaları al: var olan `/api/git/status` yetiyorsa o, yetmiyorsa `newContent(ROOT)` (`server/work/changes.ts`).
2. Kart sınıflarının klasörlerini çıkar: oturum onları ana klasörden okuyor. `docs/spec.md` gibi kart olmayan belgeler listede kalır.
3. `web/src/work/WorkPlace.tsx`: yeni worktree seçiliyken "Şu dosyalar worktree'ye gelmeyecek" listesi ve Git sayfasına link. Liste boşsa hiçbir şey görünmez.
4. Başlat hiçbir durumda engellenmez; dialog'dan commit yok.
5. TR / EN metinler, `docs/spec.md`.

**Doğrulama:** geçici repo ile test: değişmiş kod listelenir, değişmiş kart listelenmez, temiz repoda liste boştur. Açık worktree'de ve ana klasör seçiliyken liste çıkmaz. Silinmiş dosyanın listelenip listelenmediği kontrol edilir (`newContent` silinenleri saymaz).

- panel: todo → doing · work.start · 2026-12-24 20:24

## Sonuç

- `leftBehind` (`web/src/work/card-work.ts`) `/api/git/status`'tan kart klasörlerini ve silinenleri eler ([[AD-014]]); server değişmedi. `WorkPlace.tsx` listeyi 4 saniyede bir yeniler, Git linki yeni sekmede açılır ki yazılan mesaj kaybolmasın.
- Test: `test/left-behind.test.ts` (geçici repo: değişmiş, stage'li, yeni, yeniden adlandırılmış, silinmiş dosya; değişmiş ve yeni kart; temiz repo).
- Elle: `WorkPlace` jsdom'da gerçek panele karşı çalıştırıldı. Temiz repo, ana klasör ve açık worktree'de liste yok; kirli repoda yalnız kod ve `docs/spec.md` var.
- Typecheck ve build temiz. Tüm testlerde tek kırmızı `cards-api.test.ts` "reports a changed project file": sandbox'ta `fs.watch` `EMFILE` veriyor, bu değişiklikle ilgisiz.
- Bakılmadı: gerçek tarayıcıda görünüm (Chromium sandbox'ta açılmıyor).

- panel: doing → review · work.review · 2026-12-24 20:29

## QA

QA: geçti

- **Ölçütler:** değişmiş, stage'li, yeni ve yeniden adlandırılmış dosya listelenir; kart listelenmez; `docs/spec.md` listelenir; temiz repoda, açık worktree'de ve ana klasör seçiliyken liste ve link yok. Başlat düğmesinin koşulları değişmedi, dialog'da commit yok. TR / EN metinler ve `docs/spec.md` tamam.
- **Kenar durumlar** (geçici repo): stage'lenip silinen dosya, boşluklu ve satır sonlu ad, kart klasörüne giren ve çıkan yeniden adlandırma doğru. `git status` hata verirse hata görünür, "temiz" sanılmaz.
- **Eklenen test:** `test/work-place.test.ts` (listenin ne zaman çıktığı; `!info.open` koşulu kaldırılınca kırmızıya döndüğü denendi).
- **Tüm testler:** tek kırmızı `cards-api.test.ts` "reports a changed project file" (`fs.watch` `EMFILE`). Bu diff server'a dokunmuyor. Sandbox dışında koşulmadı.
- **Bilinen sınırlar, engel değil:** 3000'den çok değişiklikte liste eksik kalır ve dialog bunu söylemez (kodda `shortcut:` notu var). `git rm --cached` yapılmış ama diskte duran dosya, son commit'teki hâli worktree'ye geldiği hâlde listelenir. `.gitignore`'daki dosyalar (`.env`) da gelmez ama listede yoktur; `git status` onları saymaz.
- **Bakılmadı:** gerçek tarayıcıda görünüm; Chromium sandbox'ta açılmıyor (Mach port izni).

- panel: review → done · work.merge · 2026-12-24 21:25
