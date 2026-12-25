---
title: Kart başlığına çok satırlı metin yapıştırılmasını engelle
status: done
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

## Sonuç

Yapıştırılan metindeki satır sonları boşluğa döner (`FieldInput.tsx`, `pasteOneLine`). Yalnız yapıştırılan parça değişir; alandaki mevcut
satır sonları açılınca da, düzenlenince de kalır.

- Gerçek component Chromium'da, yapay paste olayıyla denendi: `bir⏎iki` → `bir iki`; imleç ve geri alma çalışıyor; `eski⏎satır` değişmedi.
- Agent sandbox'ı port açtırmıyor. `test/port.test.ts` ve `test/cards-api.test.ts`'in dosya izleme testi de bu ortamda düşüyor (EPERM, EMFILE).
- QA tekrarı: CRLF, CR, araya yapıştırma, seçimin üstüne yapıştırma, yalnız satır sonu ve 5000 satır denendi. Bir kusur bulundu ve giderildi: `bir` sonuna ` iki⏎` yapıştırınca `biriki` oluyordu, artık `bir iki`.
- İkinci QA tekrarı (JOB-075 ile birleşmiş kod, headless Chromium): `bir` sonuna `⏎iki` ya da `iki` önüne `bir⏎` yapıştırınca hâlâ `biriki` oluyordu. Uçtaki satır sonları da artık boşluk olur. Yan etki: `bir⏎` yapıştırınca sonda bir boşluk kalır; yeni kart başlığında Oluştur bunu siler, kart detayında silinmez.
- Üçüncü QA tekrarı (güncel main ile birleşmiş kod): panelin kendisinde denendi. İstekler port açmadan `createApp`'e yönlendirildi, headless Chromium'da gerçek pano ve ⌘V kullanıldı. `bir⏎iki` yapıştırıp Oluştur → `TST-901-bir-iki.md`, `title: bir iki`. Kart detayında `eski⏎satır` başlığı açılınca da, başka alan değişip kaydedilince de aynı kaldı. CRLF, uçlar, seçimin üstü ve geri alma doğru. Yeni kusur yok, kod değişmedi.
- Bilinen sınır: sürükleyip bırakılan çok satırlı metin hâlâ satır sonuyla girer; doğrulandı, [[JOB-094]].

- panel: todo → doing · work.start · 2026-12-23 23:31
- panel: review → doing · work.send_back · 2026-12-24 01:11
- panel: doing → review · work.review · 2026-12-24 01:12
- panel: review → doing · work.send_back · 2026-12-24 01:45
- panel: doing → review · work.review · 2026-12-24 01:45
- panel: review → done · work.merge · 2026-12-24 01:48
