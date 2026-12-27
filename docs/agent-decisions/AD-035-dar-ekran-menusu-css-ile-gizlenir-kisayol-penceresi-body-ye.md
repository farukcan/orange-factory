---
title: Dar ekran menüsü CSS ile gizlenir, kısayol penceresi body'ye taşınır
status: active
created: 2026-12-27
agent: developer
---

[[JOB-151]], [[MD-040]].

**Karar**
- 760px altında kapalı menü `display:none` ile gizlenir; bileşenler mount kalır (`.sidebar:not(.open) > :not(.brand)`).
- Kısayol penceresi `createPortal` ile `body`'ye taşınır.
- `.cols-2` 760px altında her yerde tek sütuna iner (Genel bakış limitleri, Init, yeni oturum alanları).

**Gerekçe:** Menüyü sarıp yeniden girintilemek, `Sidebar.tsx`'i aynı anda değiştiren [[JOB-152]] ve [[JOB-159]] ile çakışırdı.
Gizli sidebar'ın içinde açılan modal görünmez kalır ve sayfayı kilitlerdi.

**Geri alma:** `base.css` ve `components.css`'teki dar ekran kuralları ile `Shortcuts.tsx`'teki portal kaldırılır.
