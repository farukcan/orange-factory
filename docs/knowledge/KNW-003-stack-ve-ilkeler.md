---
title: Stack ve ilkeler
status: current
created: 2026-12-21
---

**Stack:** Node ≥ 22, Hono, Vite + React 19 + TypeScript (strict), Monaco. Arayüz TR + EN, tipli sözlük, i18n kütüphanesi yok.
Tema RemotionLab'ın industrial-mono'su, açık ve koyu (Sistem / Açık / Koyu). Test: vitest. Ayrıntı: [docs/spec.md](/docs/spec.md) §1.

**İlkeler** (projenin kodunda ve spec'inde geçerli olanlar):
- Panel kodu pakette, projeye yalnız veri yazılır; kartlar projenin içindedir ve git'tedir.
- Panelin bir kartta yaptığı statü değişikliği ve başaramadığı otomatik başlatma kartta iz bırakır (`- panel: …`).
- Panel yerel: sır dosyaları (`.env*`, `*.key`, SSH anahtarları…), `.git` ve `node_modules` görünmez ve yazılmaz.
- Agent'ların çalıştırdığı komut sürüme sabit ([[HD-002]]): `node .orange-factory/cli.mjs`; pin yalnız o dosyada.

**Karar verildi, uygulanmadı:** kod dosyaları 100 satırı geçmez, geçiyorsa dosyada nedeni yazılır ([[HD-010]]). Henüz projenin CLAUDE.md'sine girmedi; 17 dosya bu sınırı aşıyor.
