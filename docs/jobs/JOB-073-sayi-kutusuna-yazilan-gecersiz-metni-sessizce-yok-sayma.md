---
title: Sayı kutusuna yazılan geçersiz metni sessizce yok sayma
status: doing
created: 2026-12-23
plan: PLAN-016
story: STORY-007
---

[[JOB-071]] QA'inde bulundu. `FieldInput` eskiden de böyleydi, kart detayını da etkiler.

**Adımlar:** Toplantılar → Yeni kart → başlık ve `participants` dolu, `max_rounds` kutusuna `abc` yaz → Oluştur.

**Olan:** kutuda `abc` durur, hata çıkmaz, istek `max_rounds: 3` (default) gönderir. Kart ekranda görünenden farklı oluşur.
Default'u olmayan zorunlu sayıda ise kutu doluyken "Bu alan boş olamaz" çıkması beklenir (koddan, denenmedi).

**Olması gereken:** kart oluşmaz, alanın altında "sayı olmalı" hatası görünür. Kart detayında da geçersiz metin sessizce yok sayılmaz.

**Yer:** `web/src/cards/FieldInput.tsx`, sayı kolu. Oradaki "the box shows the saved value again on the next render" yorumu yanlış:
kutu kontrolsüz, metin kalıyor.

**Doğrulama:** `abc`, `1e`, boş ve `5` için test; tarayıcıda yukarıdaki adımlar.

- panel: todo → doing · work.start · 2026-12-23 23:30
