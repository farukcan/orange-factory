---
title: Kuyruktaki mesajın zaman etiketine tarama deseninden ayrı zemin ver
status: done
qa: passed
created: 2026-12-31
---

[[JOB-182]] QA'sında görüldü; o işten önce de vardı (her genişlikte).

**Adımlar:** açık tema, terminalde açık bir oturumda kuyruğa mesaj ekle, oturum sayfasını aç (390×844 ya da 1280×800).

**Olan:** `.queue-item` zemini tarama deseni (`var(--hatch)`); `.chip` şeffaf olduğu için çizgiler "KUYRUKTA · 13:35:48" yazısının üstünden geçiyor, saat zor okunuyor. Koyu temada desen soluk, sorun az.

**Olmalı:** etiket düz zemin üstünde, `.queue-text` gibi (`background: var(--cell)`), her iki temada okunur.

**Doğrulama:** 390×844 ve 1280×800 görüntüsü, açık ve koyu tema.

- panel: todo → doing · kanban · 2026-12-31 19:44

**Sonuç (commit 41c4273, `of/JOB-192`):** `.queue-item > .chip { background: var(--cell); }`. Build ve typecheck geçti. Testler sırayla koşunca 1556/1557; kalan biri (`cards-api` file events) sandbox'taki `EMFILE` watcher hatası. Görüntü, derlenmiş CSS ile statik kuyruk markup'ından alındı (390×844, 1280×800, açık + koyu); gerçek terminal oturumunda denenmedi.

**QA: geçti** (commit 41c4273)

- Diff tek CSS kuralı: `.queue-item > .chip { background: var(--cell); }`. `.queue-item` yalnız `QueueList`'te kullanılıyor.
- Gerçek panelde denendi (geçici klon, elle kurulmuş sahte terminal oturumu, `enqueueMessage` ile 4 mesaj: kısa, uzun, çok satırlı, boşluksuz 300 karakter). 1280×800 ve 390×844, açık + koyu: etiket düz zeminde, saat okunuyor; yatay taşma yok. Gerçek `claude` süreciyle denenmedi.
- 1280×800'de kuyruk 110px'te kendi içinde kayıyor (JOB-145, bilinçli); sorun değil.
- Typecheck ve build geçti; test 1556/1557 (kalan: `cards-api` file events, sandbox `EMFILE`).
- Test eklenmedi: yalnız görsel CSS değişikliği.

- panel: review → done · work.merge · 2026-12-31 22:50
