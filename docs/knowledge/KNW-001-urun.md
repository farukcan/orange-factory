---
title: Ürün
status: current
created: 2026-12-21
---

Orange Factory, bir proje klasörüne `npx orange-factory` ile eklenen, Claude Code ile çalışan **agentic proje paneli**.
İşleri, kararları ve ürün bilgisini projenin içinde, şemalı markdown kartlar olarak tutar; Claude Code oturumlarını izler ve
yönetir; agent rolleri, skill'ler ve karar akışını projeye kurar. Panel kodu npm paketinde yaşar, projeye yalnız veri yazılır.

- Yereldir: yalnız `127.0.0.1`'i dinler, hesap ya da sunucu gerektirmez, dışarıya istek atmaz.
- Bölümler ve ne yaptıkları: [README](/README.md) (İngilizce), [BENIOKU.md](/BENIOKU.md) (Türkçe). README değişince BENIOKU.md de aynı commit'te güncellenir. Tasarım ve kararlar: [docs/spec.md](/docs/spec.md).
- Kart sistemi [[SPEC-001]], oturumlar arası arama [[SPEC-002]], worktree ile paralel işler [[SPEC-003]], proje akışı [[SPEC-004]].
- M11 ([[HD-009]], [[PLAN-015]]): kartı anan oturumlar kart sayfasında, tema (Sistem / Açık / Koyu), çalışan paneller
  arasında sidebar'dan geçiş. Kod main'de, npm'deki 0.1.4'te yok; gerçek panellerle denendi ([[JOB-066]]).
- Kapsam dışı olanlar: `docs/spec.md` §10.
