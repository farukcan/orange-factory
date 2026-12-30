---
title: İlk açılışta git ve claude eksiğini söyle, bozuk yönlendirmeyi düzelt
status: done
created: 2026-12-27
---

Karar: [[MD-048]]. Toplantı: [[MTG-012]].

**Sorun:** boş klasörde kurulan projede worktree açılmıyor (`server/work/base.ts`: `no_git`, `no_commit`). Init'in yazdığı agent'lar commit'lenmeden worktree'ye gelmiyor. README ve `of-init` bunları söylemiyor.

**Yapılacak**
- README kurulumu ve `templates/skills/of-init/SKILL.md` kapanışı: git reposu yoksa `git init`, sonra Init'in yazdığı dosyaları commit'le.
- `claude` PATH'te yokken oturum ham `spawn claude ENOENT` yerine ne yapılacağını söylesin (`server/sessions/panel-process.ts`). Önce durumu üret; bulgu koddan çıkarıldı.
- `noClassesHint` (`web/src/i18n`), kullanıcının projesinde olmayan `docs/spec.md §3` yerine "Projeyi kur"a yönlendirsin; TR ve EN.

**Kapsam dışı:** panelden `git init`, Genel bakış'ta "sıradaki adım".

**Kabul**
- [x] README ve `of-init` git ve ilk commit adımını söylüyor.
- [x] `claude` yokken oturum sayfasında anlaşılır mesaj var.
- [x] Boş durum metni var olan bir yere yönlendiriyor.

**Doğrulama:** typecheck, testler; `claude`'suz PATH ile panelde deneme (headless).

- panel: todo → doing · work.start · 2026-12-28 15:48
- panel: started by an agent (session a9fb742c-d070-4800-919c-568d3e885bd4) · 2026-12-28 15:48

**Sonuç** (branch `of/JOB-178`, commit edilmedi)
- README ve `of-init` kapanışı `git init` ve ilk commit'i söylüyor; kişisel `.claude/settings.local.json` commit listesinde yok.
- `claude` yokken oturum sayfası ve hesap limitleri ne yapılacağını söylüyor (`claudeSpawnError`; İngilizce, diğer sunucu hataları gibi).
- Boş durum metni `#/init` linki.
- Typecheck ve build temiz; testler 1425/1426, tek hata `cards-api.test.ts` dosya izleme testi (sandbox'ta `EMFILE`). `claude`'suz PATH ile panelde headless denendi.

**QA: geçti** (branch `of/JOB-178`, commit edilmemiş değişiklikler)
- Kabul 1 (README, `of-init`): boş klasörde Init, `git init`, README'deki yollar commit'lendi; Init'ten commit dışı dosya kalmadı (yalnız ignore'lu `.orange-factory/cache/`). Worktree açıldı, `.claude/agents/qa.md` içinde.
- Kabul 2 (`claude` yok): `claude`'suz PATH ile panelde oturum sayfası, hesap limitleri ve karttan başlatma ne yapılacağını söylüyor. Karttan başlatmada kart `todo` kalıyor.
- Kabul 3 (boş durum): TR metni `#/init`'e gidiyor, "Projeyi kur" sayfası açılıyor. EN metni koddan kontrol edildi.
- Typecheck ve build temiz (build `--configLoader runner` ile; sandbox). Testler 1425/1426; tek hata `cards-api.test.ts` dosya izleme (sandbox `EMFILE`). İlk koşuda bir test daha düştü, adı yakalanamadı, sonraki iki koşuda tekrarlamadı.
- Eklenen test: `test/claude-missing.test.ts`, `claude`'suz PATH ile gerçek `probeControl` çağrısı (2/2). Ekleme sonrası tam test seti yeniden koşulmadı, yalnız bu dosya ve typecheck.
- Not (kalma nedeni değil): git olmayan ama içinde kod olan klasörde yalnız Init'in dosyaları commit'lenirse worktree'de kod olmaz. README ve `of-init`'e "projenin kendi dosyalarını da commit'le" eklenebilir.

- panel: review → done · work.merge · 2026-12-29 21:27
