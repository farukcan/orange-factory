---
title: Taşı ve çalıştır kanban'da kalır, boştaki oturumu kapatır
status: active
created: 2026-12-25
session: b8eef858-db21-4c67-90a6-d7a0525f1ee7
agent: developer
---

[[JOB-098]]'de alındı; [[HD-014]]'ün uygulama ayrıntısı.

- **Sayfa:** oturum açılınca kanban'da kalınır, odak kartın yeni yerine geçer. Kart sayfasındaki Başlat ise oturuma gider.
- **Boştaki oturum:** worktree'de bekleyen önceki aşamanın oturumu kapatılır, sonra devam ettirilebilir. Kapatılmasa `doing → review` taşıması 409 alırdı. Zincir ve "Geri gönder" de böyle yapar.
- **İz:** kartta `work.start` yerine `kanban` yazar. Statü bu arada değiştiyse ezilmez, kullanıcı hatayı görür.

**Geri alma:** `useKanbanMove.ts`'teki `started` (sayfa), `server/work/start.ts`'teki `dropped` dalı (oturum).
