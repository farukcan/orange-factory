---
title: "{{cli}}, --version, LICENSE, yönetilen güncellemeler ve Tümünü uygula"
status: done
created: 2026-12-15
plan: PLAN-007
---

- `server/config.ts`: `VERSION` (package.json), `CLI`; `renderTemplate` `{{cli}}` yazar.
- `CARD_NEW_RULE` sürümlü; `withCardNewRule` eski sürümün kuralını değiştirir, `github:` kuralına dokunmaz.
- `server/catalog/managed.ts`: CLAUDE.md bloğu ve allow rule satırları (`managed: true`, atlanmaz).
- `applyAllTemplateUpdates` + `POST /api/catalog/updates/apply-all`; panelde "Tümünü uygula".
- 32 şablonda komut `{{cli}}`; LICENSE (MIT), `repository` alanı.
