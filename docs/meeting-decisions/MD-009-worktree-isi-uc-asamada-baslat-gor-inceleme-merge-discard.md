---
title: "Worktree işi üç aşamada: başlat+gör, inceleme, merge/discard"
status: active
created: 2026-12-16
meeting: MTG-003
---

**Karar:** [[SPEC-003]]'ün aşamaları şöyle olur; her aşamaya insan onayıyla geçilir:

1. **A1 Başlat + gör:** karttan worktree'de başlat (branch, klasör, `worktree.setup`, hook'lar, Edit guard), kart id kilidi (`server/cards/write.ts` bugün kilitsiz), `git worktree list`'teki bütün worktree'lerin oturumları listede salt okunur ve kart id'siyle; yazma işlemleri yalnız `of/` branch'lerine. Merge bu aşamada elle, git ile. Süreli sandbox spike'ı da bu aşamada ([[MD-012]]).
2. **A2 İnceleme:** kriterler + base'e göre diff, tek not kutusu, "Geri gönder", `review` durumu.
3. **A3 Merge / discard** ([[MD-013]]).

A1'in sonunda kısa bir kullanım notu yazılır: kaç paralel iş yapıldı, Bash ana klasöre kaçtı mı, setup ne kadar sürdü. Not, A2 onayına girdi olur; A2'yi koşula bağlamaz.

**A1 kabul kriterleri (toplantıdan):** iki JOB aynı anda çalışır ve ana klasörün `git status`'u değişmez; agent'ın açtığı kart ya da HD panelde hemen görünür; ana klasördeki koda Edit reddedilir; panel yeniden başlayınca resume çalışır; ana klasörde `npm test` ve `git clean -ffdx` worktree'ye dokunmaz.

**Gerekçe:** Bugün hiç worktree yok; spec'teki salt okunur "Görme" aşaması boş bir ekran olurdu. A1 zaten `sessionCwd`, hook ve guard işini içeriyor.

**İtirazlar:** product-manager önce "kullanım kanıtı çıkmazsa A2/A3 bekler" kapısını önerdi; [[HD-003]]'teki insan kararını koşula bağladığı için Tur 2'de geri çekti. developer sandbox spike'ını A2 öncesine istedi; A1 içinde olması bununla uyumlu.

**Etkilediği işler:** [[SPEC-003]] "Aşamalar" bölümü; A1/A2/A3 için açılacak planlar.
