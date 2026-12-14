---
title: "M5: npm yayını ve otomatik release"
status: active
created: 2026-12-15
---

[[HD-001]] ile M5 npm yayını oldu: public `orange-factory`, MIT. Kart komutu exact pin ([[HD-002]]). Kapsam
[[MD-002]]'den: prebuilt `dist`, 0.x semver, git tag, LICENSE, `--version`, tek yerden komut (`{{cli}}`), kurulu
projelerin geçişi. Özellik: [[FEAT-008]]. İşler: [[JOB-029]], [[JOB-030]].

Soru turunda verilen kararlar (docs/spec.md §1, §6, §8):

- Eski `github:` allow rule'u kalır (MD-002'deki açık soru); önceki sürümlerin `orange-factory@x` kuralı yenisiyle
  değişir.
- CLAUDE.md bloğu ve allow rule güncelleme listesinde, diff'iyle; atlanmaz.
- Paneli başlatan komut sürümsüz: `npx orange-factory`.
- Yayın otomatik: CI/CD, npm trusted publishing (OIDC, token yok). İlk sürüm bir kez elle.
- Tetik: main'e her push (dosya filtresi yok), patch sürüm.
- Trusted publisher doğrudan `npm publish`'e izinli (stage + 2FA onayı yok).
- CI her push ve PR'da da çalışır.
- "Tümünü uygula": her sürümde ~45 dosya güncellemeye düştüğü için.
