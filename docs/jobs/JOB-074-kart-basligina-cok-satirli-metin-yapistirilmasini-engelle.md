---
title: Kart başlığına çok satırlı metin yapıştırılmasını engelle
status: todo
created: 2026-12-23
plan: PLAN-016
story: STORY-007
---

[[JOB-071]] QA'inde bulundu. Küçük: kart geçerli kalır, yalnız başlığı bozuk olur.

**Adımlar:** herhangi bir sınıf → Yeni kart → başlığa iki satırlı metin yapıştır (`bir⏎iki`) → Oluştur.

**Olan:** başlık satır sonuyla yazılır (`title: |-` ve iki satır). Eski dialog tek satırlık `<input>` kullanıyordu, tarayıcı satır sonunu
siliyordu; form `FieldInput`'un `<textarea>`'sına geçince bu kayboldu. Enter engelli, yapıştırma değil.

**Olması gereken:** satır sonu boşluğa döner. Kart detayındaki metin alanları aynı bileşeni kullanır.

**Yer:** `web/src/cards/FieldInput.tsx`, metin kolu.

**Doğrulama:** iki satırlı metin yapıştırılınca başlık `bir iki` olur; mevcut çok satırlı değer açılınca kendiliğinden değişmez.
