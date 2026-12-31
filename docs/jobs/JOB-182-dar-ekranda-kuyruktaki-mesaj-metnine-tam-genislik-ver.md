---
title: Dar ekranda kuyruktaki mesaj metnine tam genişlik ver
status: doing
created: 2026-12-28
---

[[JOB-145]] QA'sında görüldü; o işin değişikliği değil (760px altına yeni kural eklemiyor).

**Adımlar:** 390×844, TR. Terminalde açık bir oturumda 4 mesaj kuyruğa ekle, oturum sayfasını aç.

**Olan:** `.queue-item` üç sütunlu kalıyor (`auto 1fr auto`). Metne yaklaşık 5 karakterlik sütun düşüyor, "Kuyrukta bekleyen mesaj 0" 6 satıra kırılıyor; dört mesaj ekranın yarısından fazlasını kaplıyor.

**Olmalı:** dar ekranda metin kendi satırında, tam genişlikte; zaman etiketi ve Geri al üstünde ya da altında.

**Doğrulama:** 390×844 görüntüsü, TR ve EN, açık ve koyu tema.

- panel: todo → doing · kanban · 2026-12-31 13:29
