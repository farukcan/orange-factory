---
title: Durum satırındaki permission mode chip'ini TR panelde yazıldığı gibi göster
status: todo
created: 2026-12-31
---

[[JOB-153]] QA'sında doğrulandı (koddan; canlı oturum açılmadı). Kapsam dışı olduğu için ayrı iş.

**Adımlar:** paneli TR yap, `permissionMode: acceptEdits` olan bir oturumu aç.

**Olan:** durum satırındaki chip "ACCEPT EDİTS ON" basar: `session/StatusLine.tsx` İngilizce `MODE_LABEL` metnini `lang="tr"` altında `uppercase` chip'te gösteriyor.

**Olması gereken:** "ACCEPT EDITS ON". İngilizce terime `lang="en"` ([[AD-043]]); bilinmeyen mode metni (Türkçe "bilinmiyor") Türkçe kuralla büyümeye devam etsin.

**Doğrulama:** TR panelde `acceptEdits`, `bypassPermissions` ve mode'u henüz bilinmeyen oturumda chip'i oku.
