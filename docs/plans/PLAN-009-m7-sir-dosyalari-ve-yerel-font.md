---
title: M7 · Sır dosyaları ve yerel font
status: done
created: 2026-12-15
---

[[MD-003]]: kart görünümleri milestone olmayacak, küçük işler araya alınacak. M7 iki fikri kapatır:
[[IDEA-003]] ve [[IDEA-002]].

Soru turunda verilen kararlar:

- [[IDEA-003]]: gitignore'lu dosyaların hepsi değil, sadece sır dosyaları kapanır. Gizli yollara eklenenler:
  `*.pem`, `*.key`, `*.p12`, `*.pfx`, `id_rsa` / `id_dsa` / `id_ecdsa` / `id_ed25519` (ve `.pub`'ları),
  `.npmrc`, `.netrc`. Panel loopback'te çalıştığı için risk düşük; gitignore'lu ama sır olmayan dosyalar
  (dist, render çıktıları) önizlemede açılmaya devam eder.
- [[IDEA-002]]: font `@fontsource/ibm-plex-mono` (devDependency, OFL) ile pakete girer; Google Fonts isteği kalkar.

İşler: [[JOB-032]], [[JOB-033]]. Karar metni `docs/spec.md` §7 "Gizli" ve §9 M7.

**Bitti tanımı:** typecheck, test ve build temiz; panel dışarıya font isteği atmıyor; sır dosyası ağaçta
görünmüyor, `/files` ve `/api/files` 403 veriyor.
