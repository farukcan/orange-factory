---
title: Worktree oturumları hook'ları --settings ile alır, terminal oturumları salt okunur
status: active
created: 2026-12-16
meeting: MTG-003
---

**Karar:**

- Panelin başlattığı ya da devam ettirdiği worktree oturumu, panelin hook'larını (inbox, wait, Edit guard, sandbox) `--settings` ile alır. Hook komutları mutlak ROOT yolu ve `CLAUDE_PROJECT_DIR=<ROOT>` kullanır. Worktree'ye settings ya da hook dosyası yazılmaz.
- Oturumun klasörü tek fonksiyondan gelir (`sessionCwd(id)`); spawn, transcript, mesaj teslimi, kontrol probu ve hesap değiştirme (`copyTranscript`) bunu kullanır. Bugün bu yerler ROOT'a sabit: `server/sessions/manager.ts:62`, `transcript.ts:18,38`, `subagent-copy.ts:31`, `control-probe.ts:28`, `deliver.ts`.
- Git işlemleri klasör başına çalışır (`server/git/repo.ts` bugün cwd'yi ROOT'a sabitliyor, tek write kuyruğu var); kuyruk anahtarı klasör olur.
- İnsanın terminalden açtığı worktree oturumları listede **salt okunur** görünür ("terminal oturumu, salt okunur"). Panelden mesaj gerekirse oturum panelden devam ettirilir ve hook'lar o zaman gelir.

**Gerekçe:** Bugünkü hook'lar `$CLAUDE_PROJECT_DIR` okuyor (`server/hooks/settings.ts:6-7`, `panel-inbox.mts:18`, `panel-wait.mts:20`) ve `.claude/settings.local.json` ile `.orange-factory/hooks/` git'te yok. Worktree'de bu değer worktree'nin kendisi olur; kapalı oturuma giden karar mesajı ulaşmaz. Worktree'ye settings yazılırsa discard'daki `git add -A` onu commit'ler. Terminal oturumuna hook kurmak için de worktree'ye dosya yazmak gerekirdi.

**İtirazlar:** Spec terminal oturumlarına hook kurulmasını istiyordu; architect, designer, developer, product-manager salt okunur dedi, qa çekimser, researcher "panel başlatmıyorsa salt okunur". Kalan risk: panel terminal oturumunun çalıştığını bilmez; "aynı anda yalnız bir oturum" kuralı bunları kapsamaz.

**Etkilediği işler:** [[SPEC-003]] "Oturumlarla bağ"; `server/sessions/`, `server/hooks/`, `server/git/repo.ts`.
