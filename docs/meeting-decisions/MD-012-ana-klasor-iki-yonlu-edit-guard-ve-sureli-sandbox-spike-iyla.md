---
title: Ana klasör iki yönlü Edit guard ve süreli sandbox spike'ıyla korunacak
status: active
created: 2026-12-16
meeting: MTG-003
---

**Karar:**

1. **Edit guard (`PreToolUse`, `Edit`/`Write`/`NotebookEdit`) iki yönlü:** worktree içindeki kart klasörlerine yazma reddedilir (orada kartların bayat kopyası var, panel görmez); ana klasörde yalnız kart klasörlerine yazılır. Yol karşılaştırması: hedefin var olan en yakın atası `realpath` ile çözülür, `path.relative` ile karşılaştırılır (string `startsWith` değil); iki kökün realpath'i oturum başında bir kez alınır.
2. **Bash için A1'de 1 günlük sandbox spike'ı:** Claude Code sandbox'ı `--settings` ile oturum başına verilir; yazma alanı worktree + `allowWrite: ["<ROOT>/docs"]`; `allowUnsandboxedCommands: false`, `failIfUnavailable: true`. Geçti sayılma ölçütleri (geçici repo, `auto` modu):
   - Bash ile ana klasörde koda yazma, silme, `git checkout` reddedilir; ana klasörde `git status --porcelain --ignored` önce ve sonra aynı.
   - Worktree'de dosya yazma, `git commit`, `npm test` çalışır; `card new` ana `docs/`'a yazar.
   - `npm ci` (`allowedDomains` ile) ve `--resume` çalışır, inbox mesajı ulaşır; sandbox kurulamazsa oturum açılmaz.
   - Sık akışta izin sorusu çıkmaz.
3. **Geçerse** worktree oturumunun varsayılanı `auto` + sandbox + Edit guard olur. **Geçmezse** varsayılan `auto` + Edit guard olur ve başlatma dialoğu Bash'in ana klasöre yazabileceğini açıkça söyler (insan kararı: [[HD-005]]).
4. Başlatma dialoğu sandbox'ın bozduğu komutları (`gh`, docker, watchman) baştan söyler; engellenen komut oturumda görünür.

**Gerekçe:** Spec'in kendi denemesi `auto` modda Edit ve Bash'in ana klasördeki koda sorulmadan yazdığını gösterdi; yalnız uyarı yetmez. Researcher'ın kaynaklarına göre ([sandboxing](https://code.claude.com/docs/en/sandbox-setup), [settings-reference](https://code.claude.com/docs/en/settings-reference), [permission-modes](https://code.claude.com/docs/en/permission-modes)) sandbox OS seviyesinde (macOS Seatbelt), izin modundan bağımsız ve child process'leri de kapsıyor; Edit/Write, hook ve MCP'yi kapsamıyor, bu yüzden guard yine gerekli. Bu bilgiler dokümandan, denenmedi. Doküman sandbox'ı "güvenlik sınırı değil" diye tanımlıyor: kazayı önler, kötü niyeti değil.

**İtirazlar:** product-manager `auto` + hook + uyarı istiyordu (`acceptEdits` non-blocking amacını bozar); designer ve developer `acceptEdits` + uyarıyla başlayıp spike'ı sonraya bırakmak istiyordu. Tur 3'te hepsi bu formülü kabul etti.

**Etkilediği işler:** [[SPEC-003]] "Ana klasörü koruma"; A1 planı; [[HD-005]].
