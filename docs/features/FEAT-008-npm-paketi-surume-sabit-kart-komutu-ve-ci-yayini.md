---
title: npm paketi, sürüme sabit kart komutu ve CI yayını
status: building
created: 2026-12-15
plan: PLAN-007
---

Panel `npx orange-factory` ile her projeye kurulur; yeni sürüm main'e push edilince kendiliğinden çıkar.

**Kabul kriterleri**

- Şablonlardaki kart komutu `npx -y orange-factory@<sürüm>`; `github:` hiçbir şablonda kalmaz.
- `orange-factory --version` paketin sürümünü yazar.
- Yeni sürümle açılan panelde değişen şablonlar, CLAUDE.md bloğu ve allow rule güncelleme listesinde görünür;
  "Tümünü uygula" yerelde değişmemişlerin hepsini tek seferde uygular.
- Allow rule güncellenince önceki sürümün kuralı gider, `github:` kuralı ve kullanıcının kuralları kalır.
- main'e push: CI test eder, sürümü artırır, tag'ler, npm'e yayınlar (provenance ile).
