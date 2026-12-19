---
title: Worktree'ler proje klasörünün dışında, tek fonksiyondan
status: superseded
created: 2026-12-16
meeting: MTG-003
contest_note: ~/.orange-factory/worktrees/<proje>/<KART> daha mantıklı
---

**Karar:** İş alanı klasörü proje klasörünün dışında, kardeş klasörde olur: `../<proje>.of-worktrees/<KART>`. Yol tek bir fonksiyondan gelir (`worktreeDir(card)`); başka hiçbir yer yolu kendisi kurmaz. Symlink kullanılmaz; bağımlılıklar `worktree.setup` ile kurulur (ör. `npm ci`) ve başlatma dialoğu bu adımın sürdüğünü gösterir. Klasörün yolu kartta ve başlatma dialoğunda görünür, "Klasörü aç / yolu kopyala" verilir.

**Gerekçe:**

- Proje içindeyken kullanıcının araçları iç kopyayı tarıyor: bu repoda `npm test` = `vitest run`, kökte vitest config yok; developer ve architect /tmp'de vitest'in worktree'deki testleri de koştuğunu gösterdi. Kullanıcı projelerinin config'i panelin elinde değil.
- "Setup ucuz" avantajı yanıltıcı: worktree'nin kendi `node_modules`'u yokken Node ana klasörünkini kullanıyor; architect'in denemesinde `package.json` foo@2 isterken foo@1 hatasız yüklendi. Dışarıda bu durum yüksek sesle düşer.
- Dışarıda `.gitignore`, dosya izleyici/ağaç/arama dışlamaları (`server/files/paths.ts`, `events.ts`, `tree.ts`) ve iç içe yol mantığı gerekmez; `git clean -ffdx` worktree'yi silemez (qa: içeride siliyor).
- Prior art: Conductor `~/conductor/workspaces/<repo>/`, Vibe Kanban ayrı klasör; [claudeissues #41075](https://claudeissues.com/issue/41075-bug-worktrees-in-javascripts-defaulting-to-claude-worktree-clash-with-nodes-reso) proje içi worktree'nin JS'te modül çözümünü bozduğunu raporluyor (yalnız arama özeti okundu).

**Spike (A1):** proje dışı klasörde trust/izin sorusu çıkıyor mu (panel `claude -p` ile başlatıyor, `server/sessions/manager.ts:30`; denenmedi), `--add-dir <ROOT>/docs` ile karta yazma çalışıyor mu. Tutmazsa yol tek fonksiyonda olduğu için içeriye (`*` içeren `.gitignore` ile) dönmek ucuz.

**İtirazlar:** Tur 2'de designer, qa, product-manager ve researcher proje içinden yanaydı; Tur 3'te dört kanıtla (vitest, `node_modules`, `git clean`, prior art) hepsi dışarıya geçti. designer yol olarak `~/.orange-factory/worktrees/<proje>/<KART>`'ı önerdi; çoğunluk kardeş klasörü seçti, fonksiyonda değiştirilebilir. Kalan risk: proje klasörü taşınırsa worktree'ler ve oturumları kopar (researcher); setup süresi bu repo için tahminen 30-90 sn (ölçülmedi).

**Etkilediği işler:** [[SPEC-003]] "Klasör ve kurulum" ve "Doğrulananlar" bölümleri (oradaki proje içi denemeler bu kararla eskir).

**İtiraz sonucu (2026-12-17):** İnsan yolu `~/.orange-factory/worktrees/<proje>/<KART>` olarak değiştirdi; toplantı turu gerekmedi (yol tek fonksiyonda, teknik engel yok). Yeni karar [[MD-020]]. Bu kartın "proje dışı" ilkesi ve gerekçeleri geçerli, yalnız yer değişti.
