---
title: Dar ekranda kuyruktaki mesaj metnine tam genişlik ver
status: done
created: 2026-12-28
qa: passed
---

[[JOB-145]] QA'sında görüldü; o işin değişikliği değil (760px altına yeni kural eklemiyor).

**Adımlar:** 390×844, TR. Terminalde açık bir oturumda 4 mesaj kuyruğa ekle, oturum sayfasını aç.

**Olan:** `.queue-item` üç sütunlu kalıyor (`auto 1fr auto`). Metne yaklaşık 5 karakterlik sütun düşüyor, "Kuyrukta bekleyen mesaj 0" 6 satıra kırılıyor; dört mesaj ekranın yarısından fazlasını kaplıyor.

**Olmalı:** dar ekranda metin kendi satırında, tam genişlikte; zaman etiketi ve Geri al üstünde ya da altında.

**Doğrulama:** 390×844 görüntüsü, TR ve EN, açık ve koyu tema.

**Yapılan:** `session.css` içine 760px altı kural: zaman etiketi ve Geri al üst satırda, metin altta tam genişlikte. 390×844, TR ve EN, açık ve koyu temada derlenmiş CSS ile statik sayfada kontrol edildi (canlı oturumda değil): 4 mesaj 299px yer tutuyor, yatay taşma yok. typecheck ve build geçti; testlerde 1469/1470, kalan biri dosya izleme testi (sandbox: `EMFILE`).

- panel: todo → doing · kanban · 2026-12-31 13:29

**QA kanıtı (a210336):** gerçek panel (atılabilir proje, sahte terminal oturumu, 6 kuyruk mesajı; 300 karakterlik boşluksuz ve çok paragraflı olanlar dahil).
- 390×844, TR/EN × açık/koyu: metin kendi satırında 314px; zaman etiketi ve Geri al üst satırda; yatay taşma yok.
- 320 ve 760px: taşma yok. 761 ve 1280px: eski üç sütunlu düzen aynen duruyor.
- Geri al çalıştı (6 → 5).
- typecheck ve build geçti. Testler sandbox'ta yük altında 8-15 zaman aşımı / `EMFILE` verdi; ilgili dosyalar sırayla koşunca 967/968, kalan biri dosya izleme testi (`EMFILE`).
- Otomatik test eklenmedi: yalnız CSS düzeni, projede tarayıcı testi yok.
- Kapsam dışı, önceden var olan: [[JOB-192]].

QA: geçti

- panel: review → done · work.merge · 2026-12-31 19:37
