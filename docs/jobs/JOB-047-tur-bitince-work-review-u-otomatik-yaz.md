---
title: Tur bitince work.review'u otomatik yaz
status: done
created: 2026-12-19
plan: PLAN-012
---

[[MD-016]]: panelin kendi oturumunda tur hatasız bitince ve rozet koşulları sağlanınca `work.review` yazılır.

- Açılışta, hata ile biten ya da kesilen turda yazılmaz; "İncelemeye al" elle yol olarak kalır.
- Arka planda Bash ya da agent sürerken yazılmaz (stdout `background_tasks_changed`): bitince Claude Code yeni tur açar.
- Statü akışta yoksa kartta not görünür.
