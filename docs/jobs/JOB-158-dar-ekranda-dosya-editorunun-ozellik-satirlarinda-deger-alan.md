---
title: Dar ekranda dosya editörünün özellik satırlarında değer alanını genişlet
status: todo
created: 2026-12-27
---

[[JOB-156]] QA'sında görüldü; o işin kapsamı dışında (satır CSS'ine dokunmuyor).

**Adımlar**
1. Paneli 390×844'te aç, Dosyalar'a git.
2. `status`, `created`, `plan` alanları olan bir kart dosyası seç, "Editör" görünümüne geç.

**Olan:** özellik satırında etiket sütunu satırın çoğunu kaplıyor, değere yaklaşık 90px kalıyor. Tarih "27.12.2" diye kesiliyor, plan "PLAN-020" bile sığmıyor, başlık birkaç satıra bölünüyor.

**Olması gereken:** 390px'te tarih ve ilişki id'si tam okunur; başlık satırın genişliğini kullanır.

**Doğrulama:** açık ve koyu temada 390×844 ve 1440×900 görüntüsü (headless), TR ve EN; typecheck ve testler.
