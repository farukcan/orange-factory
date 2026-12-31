---
title: Kuyruktaki mesajın zaman etiketine tarama deseninden ayrı zemin ver
status: todo
created: 2026-12-31
---

[[JOB-182]] QA'sında görüldü; o işten önce de vardı (her genişlikte).

**Adımlar:** açık tema, terminalde açık bir oturumda kuyruğa mesaj ekle, oturum sayfasını aç (390×844 ya da 1280×800).

**Olan:** `.queue-item` zemini tarama deseni (`var(--hatch)`); `.chip` şeffaf olduğu için çizgiler "KUYRUKTA · 13:35:48" yazısının üstünden geçiyor, saat zor okunuyor. Koyu temada desen soluk, sorun az.

**Olmalı:** etiket düz zemin üstünde, `.queue-text` gibi (`background: var(--cell)`), her iki temada okunur.

**Doğrulama:** 390×844 ve 1280×800 görüntüsü, açık ve koyu tema.
