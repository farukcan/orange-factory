---
title: IBM Plex Mono'yu pakete koy
status: done
created: 2026-12-15
plan: PLAN-009
---

[[IDEA-002]] kararı ([[PLAN-009]]): `@fontsource/ibm-plex-mono` devDependency; 300/400/500 CSS'i `main.tsx`'te
import edilir, `web/index.html`'deki Google Fonts linkleri silinir.

Doğrulama: build çıktısında `fonts.googleapis` yok; tarayıcıda font IBM Plex Mono olarak yükleniyor.
