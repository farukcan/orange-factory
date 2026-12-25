---
title: Görsel eklerken yarım adrese istek gitmesini engelle
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-008
---

[[JOB-077]] testinde bulundu. [[STORY-008]]: editör dışarıya istek atmaz. [[JOB-079]] yayına çıkmadan bitmeli.

**Tekrar:** görsel editörde `/` → Görsel, kutuya `https://ext.test/a` yaz, Network sekmesine bak.

- **Olan:** her harfte istek gider: `https://e/`, `https://ex/`, `https://ext.te/`… Proje yolu yazarken de panele `/pic.p` gibi 404 istekleri gider. Crepe'in kutu önizlemesi (`.image-preview`) CSS ile gizli ama `<img>` yine yükleniyor.
- **Olması gereken:** Enter'a ya da onaya kadar istek yok; sonra yalnız yazılan adres.

**Doğrulama:** tarayıcıda aynı adımlar, Network'te tek istek.

## Sonuç

Yeni görselin adres kutusunu artık panel çiziyor, içinde önizleme yok ([[AD-011]]). Adres Enter ya da "Tamam" ile yazılır, görsel ondan sonra yüklenir.

- **Gerçek tarayıcıda ölçüldü** (gerçek `VisualEditor`, tek sayfalık deneme build'i): `https://ext.test/a` yazarken eski kodda 12 istek, şimdi 0; Enter'dan sonra yalnız `https://ext.test/a`.
- Proje yolu ve satır içi görsel de aynı: yazarken 0, onaydan sonra 1 görsel yüklemesi. Boş Enter bir şey yapmıyor, geri al / yinele ve Tab ile "Tamam" düğmesi çalışıyor, boşluklu yol sağlam yazılıyor.
- **İncelemede bulundu, düzeltildi:** kutunun ikonu aşağı kayıyordu, satır içi kutuda kesilip kaydırma çubuğu çıkarıyordu. Şimdi eski kutuyla aynı yerde; açık ve koyu temada bakıldı.
- Typecheck ve build temiz, testler 724/726. Kalan ikisi sandbox'tan (`listen EPERM`, `EMFILE`).
- **Denenmedi:** panelin kendisi içinde (sandbox port açtırmıyor), IME ile yazma. Kalıcı otomatik test yok, projede DOM test aracı yok.
- Ayrı iş: onaylanmamış adres kaydedince kayboluyor, eski kutuda da öyleydi ([[JOB-104]]).

**İnceleyen için:** değişiklik commit'lenmedi. Diff'e bak; istersen panelde bir kez dene. Tamamsa `done`.

- panel: todo → doing · work.start · 2026-12-24 01:58
- panel: review → done · work.merge · 2026-12-24 02:07
