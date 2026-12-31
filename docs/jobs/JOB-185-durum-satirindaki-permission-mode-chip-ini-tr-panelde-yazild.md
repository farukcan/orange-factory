---
title: Durum satırındaki permission mode chip'ini TR panelde yazıldığı gibi göster
status: done
created: 2026-12-31
qa: passed
---

[[JOB-153]] QA'sında doğrulandı (koddan; canlı oturum açılmadı). Kapsam dışı olduğu için ayrı iş.

**Adımlar:** paneli TR yap, `permissionMode: acceptEdits` olan bir oturumu aç.

**Olan:** durum satırındaki chip "ACCEPT EDİTS ON" basar: `session/StatusLine.tsx` İngilizce `MODE_LABEL` metnini `lang="tr"` altında `uppercase` chip'te gösteriyor.

**Olması gereken:** "ACCEPT EDITS ON". İngilizce terime `lang="en"` ([[AD-043]]); bilinmeyen mode metni (Türkçe "bilinmiyor") Türkçe kuralla büyümeye devam etsin.

**Doğrulama:** TR panelde `acceptEdits`, `bypassPermissions` ve mode'u henüz bilinmeyen oturumda chip'i oku.

- panel: todo → doing · kanban · 2026-12-31 13:30

## Sonuç

`session/StatusLine.tsx`: mode biliniyorsa chip `lang="en"` alıyor; bilinmiyorsa panel dilinde kalıyor. TR panelde sahte oturumlarla headless okundu: "ACCEPT EDITS ON", "BYPASS PERMISSIONS ON", "MOD BİLİNMİYOR".

Typecheck geçti. Testler: 1500'ün 1496'sı geçti; kalan 4'ü ve 1 `EMFILE` hatası timeout ya da sandbox dosya izleme kaynaklı, `web/` koduna dokunmuyor. Değişiklik worktree'de commit edilmedi (merge `commitLeftovers` ile alır).

## QA

QA: geçti

- Gerçek panel (bu daldan build, sahte `HOME` ve transcript'ler, headless, dil TR), chip'in ekranda görünen metni: `acceptEdits` → "ACCEPT EDITS ON", `bypassPermissions` → "BYPASS PERMISSIONS ON", mode'suz → "MOD BİLİNMİYOR". Oturumlar arasında geçişte `lang` doğru güncellendi.
- `test/statusline-mode.test.ts` eklendi (4 test, listede olmayan mode dahil); geçti.
- Typecheck geçti. `npm test`: 1504 testin 1502'si geçti. Kalanlar: `cards-api` file events (`EMFILE`, sandbox) ve `merge.test.ts`'te bir timeout; `merge.test.ts` tek başına 7/7 geçti.

- panel: review → done · work.merge · 2026-12-31 19:38
