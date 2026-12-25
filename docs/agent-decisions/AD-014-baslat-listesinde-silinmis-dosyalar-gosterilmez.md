---
title: Başlat listesinde silinmiş dosyalar gösterilmez
status: active
created: 2026-12-24
session: 568a5c0a-0e5b-4b28-b853-07bc00f9ca74
agent: developer
---

[[JOB-096]]'da alındı.

- **Karar:** "worktree'ye gelmeyecek dosyalar" listesi `/api/git/status`'tan web'de hesaplanır; ana klasörde silinmiş ama commit'lenmemiş dosyalar listede yoktur.
- **Neden:** silinen dosya son commit'te durduğu için worktree'ye gelir; "gelmeyecek" demek yanlış olurdu. `newContent` de silinenleri saymaz. Var olan endpoint yettiği için server'a kod eklenmedi.
- **Sınır:** silme işleminin worktree'ye yansımadığını yalnız dialog'daki genel "commit'lenmemiş değişiklikler gelmez" cümlesi söyler.

**Geri alma:** `web/src/work/card-work.ts`'te `leftBehind` içindeki `"D"` koşulu.
