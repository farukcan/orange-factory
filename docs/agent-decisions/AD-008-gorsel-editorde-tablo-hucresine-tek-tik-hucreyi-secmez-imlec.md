---
title: Görsel editörde tablo hücresine tek tık hücreyi seçmez, imleci koyar
status: active
created: 2026-12-23
session: ac86d517-5110-4391-b281-7f5201ebd60d
agent: developer
---

**Karar:** Crepe'in tablo özelliği `selectCellOnClick: false` ile kurulur (`web/src/files/visual/builder.ts`).

**Gerekçe:** Varsayılanda hücreye ilk tık hücrenin içeriğini seçiyor. O zaman hücredeki `[[ID]]`'de [[SPEC-005]]'in "tek tık düzenler" kuralı ve ⌘/Ctrl+Enter çalışmıyordu ([[JOB-080]], tarayıcıda görüldü).

**Geri alma:** o seçenek silinir; dosya biçimine etkisi yok.
