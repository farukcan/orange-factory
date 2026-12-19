---
title: Merge ve discard sıralı, idempotent ve force'suz olacak
status: active
created: 2026-12-16
meeting: MTG-003
---

**Karar:**

- **Merge sırası:** (1) commit'lenmemiş iş commit'lenir, (2) branch ucu gizli ref'e yazılır (`refs/orange-factory/merged/<KART>`), (3) base worktree'ye alınır, squash commit `commit-tree <tree> -p <base>` ile yapılır, (4) ana klasör `--ff-only` ile ilerler, (5) kart `done`, (6) en son `git worktree remove` (`--force` olmadan) ve branch silinir.
- **Discard sırası:** commit → `update-ref refs/orange-factory/discarded/<KART>` → `worktree remove` (force'suz) → `branch -D`; kart `todo`.
- **Idempotent:** her adım durumu git'ten okur. Yarım kalan merge kartta "Tamamla" olarak görünür, aynı fonksiyon kaldığı yerden devam eder. Ayrı bir açılış toparlama mekanizması yok.
- **Kilit:** git'i değiştiren işlemler panelde tek kilitten geçer; `--ff-only` adımı ana klasörün kuyruğundan.
- **Otomatik temizlik yok:** panel arka planda hiçbir worktree'yi silmez; yalnız insanın onayladığı merge/discard siler.
- **Ignore'lu dosyalar:** discard ve merge dialoğu silinmeden önce worktree'deki ignore'lu dosyaları (`git status --ignored`) listeler ve bunların gizli ref'e girmediğini söyler.
- Otomatik commit başarısızsa (pre-commit hook, GPG, eksik `user.name`, LFS, submodule) işlem durur, worktree silinmez.
- **A3 kabul kriteri:** her adımdan sonra panel süreci öldürülür, yeniden başlatılır ve işlem "Tamamla" ile veri kaybı olmadan biter. İki eşzamanlı merge, kirli ana klasör ve ana klasörün başka branch'te olması da denenir.

**Gerekçe:** Adımlar atomik değil ve kart git'ten ayrı bir dosya; panel çökerse tutarsız durum kalabilir (qa). qa'nın /tmp denemeleri (git 2.47.1): force'suz `git worktree remove` ignore'lu `.env`'yi exit 0 ile sessizce sildi, yani "force yok" ignore'lu dosyaları korumuyor; `--ff-only` worktree'nin eklediği dosya ana klasörde untracked varken reddetti ve hiçbir şeyi değiştirmedi; gizli ref `gc --prune=now` sonrası da okunabildi. Researcher'ın bulduğu raporlar (Vibe Kanban [#3406](https://github.com/BloopAI/vibe-kanban/issues/3406), [#3329](https://github.com/BloopAI/vibe-kanban/issues/3329); Claude Code [#84162](https://claudeissues.com/issue/84162-bug-worktree-cleanup-is-unsafe-on-windows-git-worktree-remove-force-destroys-ntf)) otomatik ve zorlamalı silmeyle veri kaybını gösteriyor.

**İtirazlar:** developer ve researcher açılışta toparlama istiyordu; architect ve product-manager butonun idempotent olmasını yeterli buldu, uzlaşma "Tamamla" oldu.

**Etkilediği işler:** [[SPEC-003]] "Merge" ve "Geri alınabilirlik"; A3 planı.
