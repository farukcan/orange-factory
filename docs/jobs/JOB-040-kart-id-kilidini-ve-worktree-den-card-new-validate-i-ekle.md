---
title: Kart id kilidini ve worktree'den card new / validate'i ekle
status: done
created: 2026-12-17
plan: PLAN-011
---

- `card new` sınıf klasöründe kilit dosyası tutar; aynı anda iki çağrı aynı id'yi alamaz.
- `card new` ve `validate` worktree içinden çalışınca ana klasöre geçer; `card new` tam yol basar.

Doğrulama: paralel `createCard` testi; worktree içinden gerçek komut.
