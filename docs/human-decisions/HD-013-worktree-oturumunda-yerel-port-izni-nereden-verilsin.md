---
title: Worktree oturumunda yerel port izni nereden verilsin?
status: decided
created: 2026-12-23
priority: high
session: 6e06f3ac-8fd3-4902-9c95-0132b627719c
options:
  - title: "Panel iletsin: ana klasördeki `.claude/settings.json`'da açılmış yerel port ve FSEvents iznini `--settings`'e eklesin"
    pros: ["Yalnız izni açan projeyi etkiler; HD-011'in amacı buydu", "Ayar ana klasörden okunur: worktree'deki agent kendi iznini genişletemez, değişiklik merge'den geçer", "Küçük kod değişikliği; yalnız bu iki anahtar iletilir"]
    cons: ["Claude Code'un bilerek koyduğu korumayı bu iki anahtar için aşar: başkasının reposunu panelle açan kişide de repodaki izin geçerli olur", "Çalışması için panel yeni sürümle yeniden başlatılmalı"]
  - title: "Sen kullanıcı ayarına ekle: `~/.claude-secondary/settings.json`'a `sandbox.network.allowLocalBinding: true`"
    pros: ["Kod değişmez, bugün denenebilir", "İzni repo değil makinenin sahibi verir"]
    cons: ["Bu hesabın bütün projelerinde sandbox'lı komutlara localhost açılır", "Her Claude hesabı ve her makine için ayrıca yapılır"]
  - title: "Açma: deneme paneli insanda kalsın"
    pros: ["Sandbox hiç gevşemez"]
    cons: ["HD-011 uygulanmamış olur; `port.test.ts` ve file events testi worktree'de hep kırık kalır"]
recommended: 1
decision: "Panel iletsin: ana klasördeki `.claude/settings.json`'da açılmış yerel port ve FSEvents iznini `--settings`'e eklesin"
decided_at: 2026-12-23T20:51:17.736Z
---

**Bağlam:** [[HD-011]]'de "bir satır ayar yeter" diye karar verildi. Ayar `main`'de, ama yeni worktree oturumunda ([[JOB-067]])
`listen` hâlâ `EPERM` veriyor.

**Neden:** panel worktree oturumunu `--settings` içinde `allowUnsandboxedCommands: false` ile açıyor
(`server/hooks/worktree-settings.ts`). Claude Code 2.1.357'nin kendi ayar açıklaması: "When managed settings or a --settings file
set allowUnsandboxedCommands: false […] true from project settings […] is ignored". Yani repo, sandbox'ı gevşetemiyor;
kullanıcı ayarı ve `--settings` gevşetebiliyor ([doküman](https://code.claude.com/docs/en/sandbox-admin-config)).

**Yerel port izni ne açar:** port dinlemeyi ve localhost'taki **her** porta bağlanmayı; çalışan gerçek panel dahil. Bu risk
[[HD-011]]'de kabul edilmişti.

**FSEvents ([[HD-011]]'de yoktu):** file events testindeki `EMFILE` ayrı bir sandbox engeli. macOS'un dosya izleme servisi
`com.apple.FSEvents` kapalı; deneme panelinde canlı yenileme de bu yüzden çalışmaz. Aday izin:
`sandbox.network.allowMachLookup: ["com.apple.FSEvents"]`. İzin, sandbox'lı komutun dosya değişikliği bildirimlerini almasını sağlar.

**Denenmedi:** üç seçenekten hiçbiri; oturumun kendi sandbox'ı içinden açılamıyor. `allowMachLookup`'ın FSEvents için yettiği de.
2. seçenekte FSEvents ayrıca eklenmeli.

**Bekleyen:** [[JOB-067]] adım 1-3 ve 5 (deneme paneli, localhost, KNW kartı).
