---
agent: developer
title: Dipnot boş paragrafı için GFM paragraph handler'ına delege edildi
status: active
created: 2026-12-31
---

Karar: boş paragraf kuralı (`web/src/files/visual/blank-line.ts`) artık `html` yerine `paragraph` handler'ında; yazımı GFM'in task list handler'ına bırakır (`mdast-util-gfm-task-list-item`, devDependency). İş: [[JOB-177]].

Gerekçe: karar için paragrafın içinde durduğu dipnot ve kardeşleri gerekiyor; `html` handler'ı yalnız paragrafı görüyor. Düz `defaultHandlers.paragraph` task işaretlerini (`- [ ]`) siliyor.

Geri alma: branch'teki commit'i geri al.
