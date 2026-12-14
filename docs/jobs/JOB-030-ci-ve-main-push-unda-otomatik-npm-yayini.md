---
title: CI ve main push'unda otomatik npm yayını
status: doing
created: 2026-12-15
plan: PLAN-007
---

`.github/workflows/ci.yml`: `check` (her push ve PR: typecheck, test, build) ve `release` (main push'u: `npm
version patch`, commit + tag push, `npm publish` OIDC ile).

Elle yapılacaklar (bir kez):

1. `npm login`, sonra repo kökünde `npm publish` (0.1.0).
2. npmjs.com → orange-factory → Settings → Trusted publishing: GitHub Actions, `farukcan` / `orange-factory`,
   workflow `ci.yml`, "npm publish" izni işaretli.
3. M5 commit'ini push et: CI 0.1.1'i yayınlar (ayarın 2 gün içinde ilk yayını yapması gerekir).
