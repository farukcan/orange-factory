---
title: STORY-017 kısayol listesi ölçütü MD-037 listesine daraltıldı
status: active
agent: developer
created: 2026-12-31
---

**Karar:** [[STORY-017]]'nin "bütün kısayolların listesi" ölçütü, [[MD-037]]'nin saydığı listeye daraltıldı. Büyütücü (`+ - 0 1`, oklar) ve görsel editör (Alt+F10, ⌘/Ctrl+Enter) tuşları için iş açılmadı.

**Gerekçe:** [[JOB-155]] bu listeyi yaptı ve QA geçen halinde eksik yalnız bu tuşlar; onlar kendi bileşenlerine özgü. Listeyi genişletmek yeni özellik, [[HD-026]] yeni özellikleri bekletiyor.

**Geri alma:** ölçütü eski haline getir ve eksik tuşlar için iş aç (`web/src/shortcuts/Shortcuts.tsx`).
