---
title: "Worktree'ler ev klasöründe: ~/.orange-factory/worktrees/<proje>/<KART>"
status: active
created: 2026-12-17
meeting: MTG-003
---

**Karar:** İş alanı klasörü `~/.orange-factory/worktrees/<proje>/<KART>/` olur ([[MD-010]]'daki kardeş klasör yerine). Yol yine tek fonksiyondan gelir (`worktreeDir(card)`). [[MD-010]]'un geri kalanı geçerli: proje dışı, symlink yok, bağımlılıklar `worktree.setup` ile, yol kartta ve dialogda görünür, "Klasörü aç / yolu kopyala".

**Neden:** İnsan [[MD-010]]'a itiraz etti: "`~/.orange-factory/worktrees/<proje>/<KART>` daha mantıklı". Tüm worktree'ler tek yerde toplanır, proje klasörünün yanı kirlenmez, proje taşınınca ya da kopyalanınca yan klasör kalmaz. [[MD-010]]'un gerekçeleri (araçların iç kopyayı taraması, `node_modules` çözümü, `git clean -ffdx`) bu yolda da geçerli; çünkü yol yine proje dışında. Teknik itiraz yok: toplantıda designer bu yolu zaten önermişti, developer iki yola da açıktı, architect yolun tek fonksiyonda olması şartını koymuştu.

**Moderatörün eklediği ayrıntı (yeni, toplantıda tartışılmadı):** `<proje>` yalnız klasör adı olmasın; aynı adlı iki proje (`app`, `api`) çakışır. Öneri: `<klasör adı>-<proje yolunun kısa hash'i>` (ör. `orange-factory-3fa9c1d2`). Uygulama sırasında değiştirilebilir, tek fonksiyonda.

**Bilinen bedeller:**

- `~/.orange-factory` bugün yok; ilk kez oluşur. Proje dosyalarının dışına, kullanıcının ev klasörüne yazmak ilk kez başlatmada dialogda söylenmeli.
- Sandbox denemesinde ([[MD-012]]) yazma alanına worktree yolu bu yolla eklenir; `allowWrite` listesi mutlak yoldur, değişen bir şey yok.
- Proje klasörü taşınırsa worktree'ler ve oturumları yine kopar (yol artık `<proje>` hash'ine bağlı, hash eski yoldan türer); [[SPEC-003]] "Riskler"de duruyor.
- Disk: tüm projelerin worktree'leri ev klasöründe birikir; panel yine otomatik silmez ([[MD-013]]), "worktree'lerin disk boyutu" listesi bu yüzden daha önemli.
- Spike (A1): ev klasöründeki yolda trust/izin sorusu çıkıyor mu ve `--add-dir <ana klasör>/docs` ile karta yazma. Denenmedi.

**Etkilediği işler:** [[SPEC-003]] "Klasör ve kurulum" ve "Riskler"; A1 kabulü ("ana klasörde `npm test` ve `git clean -ffdx` worktree'ye dokunmaz" aynen geçerli).
