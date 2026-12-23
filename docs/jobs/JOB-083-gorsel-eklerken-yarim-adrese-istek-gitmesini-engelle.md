---
title: Görsel eklerken yarım adrese istek gitmesini engelle
status: todo
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-077]] testinde bulundu. [[STORY-008]]: editör dışarıya istek atmaz. [[JOB-079]] yayına çıkmadan bitmeli.

**Tekrar:** görsel editörde `/` → Görsel, kutuya `https://ext.test/a` yaz, Network sekmesine bak.

- **Olan:** her harfte istek gider: `https://e/`, `https://ex/`, `https://ext.te/`… Proje yolu yazarken de panele `/pic.p` gibi 404 istekleri gider. Crepe'in kutu önizlemesi (`.image-preview`) CSS ile gizli ama `<img>` yine yükleniyor.
- **Olması gereken:** Enter'a ya da onaya kadar istek yok; sonra yalnız yazılan adres.

**Doğrulama:** tarayıcıda aynı adımlar, Network'te tek istek.
