---
title: Link önizlemesi önce kart, sonra .md; yalnız markdown önizlemesinde
status: active
created: 2026-12-27
meeting: MTG-011
---

**Karar:** önizleme yalnız markdown önizlemesindeki linklerde açılır; önce kart linki, sonra ayrı işle proje içi `.md` linki.

- Kart: id, başlık, statü ve gövdenin ilk satırları.
- 400 ms sonra ve klavye odağında açılır; Esc kapatır, imleç kutunun üstüne geçebilir (WCAG 1.4.13). Dokunmatikte açılmaz, link normal çalışır.
- Kapsam dışı: dış link (panel dışarıya istek atmaz), görsel editör, Monaco, kanban ve tablo, önizleme içinde önizleme.

**Neden:** kart linki en sık durum; `.md` ayrı işte daha az riskli.

**Oylama ve itirazlar:** 2-1-1, tam uzlaşma yok. architect ikisini tek işte istedi (aynı bileşenden geçiyorlar). developer ilk sürümde gövdesiz ama her yüzeyde çalışan bir önizleme istedi (gövde ek istek ve yükleme hali getiriyor).

**Etkilediği işler:** [[STORY-020]], [[JOB-168]], [[JOB-169]].
