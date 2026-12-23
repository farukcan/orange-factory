---
title: Worktree oturumunda deneme panelini aç ve nasıl yapılacağını yaz
status: doing
created: 2026-12-22
---

[[HD-011]] kararının uygulaması. Yapılan: worktree `of/HD-009`'da `.claude/settings.json`'a `sandbox.network.allowLocalBinding: true`.

**Henüz çalıştığı görülmedi.** Ayar eklendikten sonra aynı oturumda `listen` hâlâ `EPERM` verdi (3 deneme, yaklaşık 15 sn).
Olası neden: açık oturum ayarı sonradan almıyor. Bu yüzden yeni bir worktree oturumunda, ayar `main`'e merge edildikten sonra bakılmalı.

## Yapılacaklar

1. Yeni worktree oturumunda `npx vitest run test/port.test.ts`. Hâlâ `EPERM` ise neden bulunur: panelin `--settings` ile verdiği
   `sandbox.network` (`server/hooks/worktree-settings.ts`) proje ayarını eziyor olabilir.
2. Deneme panelini gerçek panelden ayrı durum klasörüyle aç; kod gerekmez, `HOME` yeter:
   `mkdir -p $TMPDIR/home/.orange-factory && cd <deneme klasörü> && HOME=$TMPDIR/home node <worktree>/bin/orange-factory.js`.
   Kaydın `$TMPDIR/home/.orange-factory/panels`'a yazıldığı görüldü (port açılmadan, `registerPanel` doğrudan çağrılarak).
   Bu `HOME`'da Claude hesabı ve oturum yok; oturum gösteren özellikler için ayrıca veri gerekir.
3. `localhost`'a bağlanabiliyor mu bak (yalnız kendi açtığın deneme paneliyle; gerçek panele istek atma).
4. `cards-api` file events testindeki `EMFILE: too many open files, watch` port ayarından bağımsız görünüyor; nedenini bul.
5. Çalışan yöntemi bir KNW kartına yaz: başlatma, `HOME`, build (`vite build --configLoader runner`), kapatma, gerçek panele dokunmama kuralı.

**Doğrulama:** yeni bir worktree oturumunda agent iki deneme paneli açıp birinden diğerine geçmiş; `port.test.ts` geçiyor.

- panel: todo → doing · work.start · 2026-12-23 23:29
