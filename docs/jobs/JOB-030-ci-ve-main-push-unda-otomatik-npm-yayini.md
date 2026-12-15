---
title: CI ve main push'unda otomatik npm yayını
status: done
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

Sonuç: 0.1.0 elle yayınlandı (2FA'lı hesapta etkileşimsiz kabukta `npm publish --otp=<kod>` gerekti; OTP'siz
deneme npm'de boş bir `0.0.0-stage` placeholder bıraktı). M5 push'unda CI 0.1.1'i OIDC ile, provenance imzalı
yayınladı ve `release: v0.1.1 [skip ci]` commit'ini + `v0.1.1` tag'ini main'e itti.
