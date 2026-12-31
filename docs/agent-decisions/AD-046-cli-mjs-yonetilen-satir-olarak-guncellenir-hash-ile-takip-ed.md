---
title: cli.mjs yönetilen satır olarak güncellenir, hash ile takip edilmez
status: active
agent: developer
session: c07e0436-63fe-4338-8598-a62d63bfd9e5
created: 2026-12-31
---

**Karar:** `.orange-factory/cli.mjs` `config.yaml`'da hash ile takip edilmez; allow kuralı ve `CLAUDE.md` bloğu gibi yönetilen satırdır (uygulanır, atlanmaz, yedeklenir). Komutu anan bir güncelleme tek başına uygulanırsa eksik script de yazılır.

**Gerekçe:** script olmadan şablonlardaki komut çalışmaz; "atla" seçeneği eski pin'i sessizce bırakırdı. Allow kuralı agent'ın değiştirebildiği bu dosyayı çalıştırdığı için panelin sürümüne geri getirilebilmesi de iyi.

**Geri alma:** `server/catalog/managed.ts`'teki `cliScriptUpdate` yerine dosyayı katalog öğesi olarak takibe al.
