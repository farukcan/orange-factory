---
title: 100 satır kuralı bu projede zorunlu mu?
status: decided
created: 2026-12-21
priority: low
session: 8388407b-a82f-437e-9d1d-7d9e14c1aaa4
meeting: MTG-005
options:
  - title: "Yalnız büyük iki dosyayı böl: `server/sessions/manager.ts` (170) ve `shared/sessions.ts` (166); gerisine tek satır gerekçe yorumu"
    pros: ["Küçük iş", "i18n sözlükleri (152, 144 satır) doğası gereği uzun"]
    cons: ["Kural kısmen uygulanır, 15 dosya gerekçeyle geçer"]
  - title: "Kural projeye girsin (CLAUDE.md); 17 dosyanın hepsi bölünsün ya da gerekçeli olsun"
    pros: ["Tutarlı", "Gelecek dosyalar da kurala bağlı"]
    cons: ["Davranış değişmeyen büyük refactor; hata riski, test yükü"]
  - title: "Kural bu projede geçerli değil"
    pros: ["Sıfır iş"]
    cons: ["Global kuralını bu projede dışarıda bırakır"]
recommended: 1
decision: Kural projeye girsin (CLAUDE.md); 17 dosyanın hepsi bölünsün ya da gerekçeli olsun
decided_at: 2026-12-20T22:52:31.746Z
---

**Bağlam:** [[MTG-005]]. Developer saydı: `server`, `shared`, `web/src` altında 100 satırı geçen 17 kaynak dosya var, gerekçe yorumu yok (en büyükleri `manager.ts` 170, `shared/sessions.ts` 166, `tr.ts` 152, `en.ts` 144, `panel-process.ts` 127, `router.ts` 125, `server/files/paths.ts` 125). Architect `panel-process.ts` ve `App.tsx`'i de andı. Kural senin global kuralın; projenin spec'inde yok.
