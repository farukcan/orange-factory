---
title: Kart detayında BODY çubuğunun görünümünü düzelt
status: done
created: 2026-12-26
---

İnsan kart detayında "BODY" yazısının iyi görünmediğini bildirdi (ekran görüntüsü: [[IDEA-009]], koyu tema, Editör modu).

**Adımlar:** koyu temada bir kart aç → Form sekmesi → Editör modu.

**Olan:** "BODY" etiketi, gri zeminli çubuğun sol kenarına yapışık. Üstündeki alan etiketleri (TITLE, STATUS) kutularının içinden boşlukla başlıyor, BODY onlarla hizalı değil. Sağdaki Editör / Önizleme / Kaynak düğmeleri de çubuğun sağ kenarına yapışık.

**Neden:** `web/src/styles/files.css` içindeki `.body-bar:has(...)` kuralı çubuğa `background: var(--alu)` veriyor ama `padding: 5px 0` ile yatay boşluk bırakmıyor. Kural [[JOB-114]] ile, çubuk yapışkan olsun diye geldi.

**Olması gereken:** etiket çubuğun kenarına yapışmaz, üstteki alan etiketleriyle aynı hizadan başlar; çubuk üstündeki ve altındaki kutularla uyumlu görünür. Çubuk kaydırırken yapışkan kalır ve altından geçen metni örter.

Aynı çubuk yeni kart formunda da var (`web/src/styles/cards.css`, `.new-card .body-bar`); orada zemin farklı, bozulmamalı.

## Doğrulama

- Headless tarayıcıda ekran görüntüsü: kart detayı ve yeni kart formu, açık ve koyu tema, Editör / Önizleme / Kaynak modları, geniş ekran ve 390px.
- Kart detayında BODY ile TITLE etiketinin sol kenarı aynı x'te.
- Uzun gövdede kaydırınca çubuk yapışkan kalır, metin arkasından görünmez.
- Mod değiştirince etiket ve düğmeler yatayda zıplamaz.

## Sonuç

Çubuk her modda alan kutuları gibi çerçeveli bir kutu ([[AD-028]]). Değişiklik yalnız CSS: `web/src/styles/files.css`, `cards.css`.

- Kart detayında BODY ve TITLE aynı x'te: 1280px'te 277, 390px'te 29. Üç modda da etiket ve düğmeler yatayda oynamıyor.
- Yeni kart formunda (1280px) üç modda ikisi de 202,5.
- Editör modunda uzun gövde kaydırıldı: çubuk yapışkan kaldı, metin arkasından görünmedi (detay açık ve koyu; yeni kart koyu, 1280 ve 390px).
- Typecheck ve build temiz. Testler 957/958; kalan `cards-api` dosya izleme testi (`EMFILE`, sandbox).

**Denenmedi:** Kaynak modunda uzun gövdeyle kaydırma; açık temada Önizleme ve Kaynak görüntüsü; Safari, Firefox. Otomatik test eklenmedi: projede tarayıcı testi düzeni yok. Değişiklik commit'lenmedi.

- panel: todo → doing · work.start · 2026-12-26 00:45

## QA

QA: geçti

Diff (commit'lenmemiş, `files.css` + `cards.css`) headless Chromium'da geçici bir proje kopyasında ölçüldü: kart detayı ve yeni kart formu, açık + koyu, Editör / Önizleme / Kaynak, 1280 ve 390px.

- BODY ile TITLE sol kenarı her durumda aynı x: detay 277 / 29, yeni kart 210 / 29 (1280 / 390px).
- Mod değişince etiket ve düğmeler yatayda oynamıyor; yatay taşma yok.
- Uzun gövdede çubuk yapışkan, üzerinden metin görünmüyor: detayda Editör ve Kaynak (Kaynak modu dahil, geliştiricinin denemediği); yeni kartta Kaynak (4 tema/genişlik birleşimi) ve Editör (açık tema, 1280 / 390 / 320px). Önizlemede çubuk yapışkan değil: önceden de öyleydi.
- Boş gövde ve TR etiketler (1280 / 390 / 320px) sorunsuz. 320px TR'de sağ iç boşluk 12px yerine yaklaşık 6px'e iniyor; taşma yok, ölçüt dışı.
- Typecheck ve build temiz. Testler 957/958; kalan `cards-api` dosya izleme testi `EMFILE` (sandbox).
- Otomatik test eklenmedi: değişiklik yalnız CSS, projede tarayıcı testi düzeni yok.

Denenmedi: Safari, Firefox. Değişiklik hâlâ commit'lenmedi; merge öncesi commit gerekir.

- panel: review → done · work.merge · 2026-12-26 00:57
