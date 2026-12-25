---
title: Sayı kutusunda tırnaklı sayıyı ve tam sayı olmayan değeri düzelt
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-007
---

[[JOB-073]] QA'inde bulundu. İkisi de küçük: veri kaybı yok.

**1. Tırnaklı sayı.** Kart dosyasında `size: "5"` (şemada `integer`) → kart detayı, Form sekmesi.
- **Olan:** kutuda `5`, altında "Bu alan sayı olmalı". `5` yeniden yazılıp çıkılınca hata kalır; ancak başka bir sayı yazınca kalkar.
- **Olması gereken:** `5` yazıp çıkınca değer sayı olur ve hata kalkar.
- **Yer:** `FieldInput.tsx` `OnBlur`: metin aynıysa `parse` çağrılmıyor.

**2. Tam sayı alanına `5.5`.** Yeni kart → `integer` alana `5.5` → Oluştur. JOB-073'ten önce de böyleydi.
- **Olan:** alanda hata çıkmaz, sunucu 200 döner, kart `5.5` ile şemaya aykırı oluşur.
- **Olması gereken:** alanın altında tam sayı hatası çıkar, kart oluşmaz.
- **Yer:** `web/src/cards/field-value.ts` `isNotNumber` yalnız metne bakıyor.

**Doğrulama:** iki durum için test; tarayıcıda yukarıdaki adımlar.

- panel: todo → doing · work.start · 2026-12-24 20:06

**Yapıldı** (commit'lenmedi, Merge commit'ler):
- Hatalı alanda aynı metin yeniden yazılıp çıkılınca değer uygulanır: `"5"` → `5`. Yazmadan girip çıkmak dosyayı değiştirmez.
- Yalnız tam sayı alan alanda `5.5` → "Bu alan tam sayı olmalı", yeni kart oluşmaz. `number` alanı `5.5` alır.
- Kart detayı hatayı gösterir ama kaydetmeyi engellemez ([[AD-010]]).
- `OnBlur` kendi dosyasına taşındı (`web/src/cards/OnBlur.tsx`): `FieldInput.tsx` 100 satırı geçiyordu.

**Doğrulandı:** iki durum için kalıcı testler (`field-input.test.ts`, `new-card.test.ts`). Ayrıca karttaki adımlar gerçek `CardForm` ve
`NewCardDialog` ile geçici bir DOM'da (happy-dom, taklit API, gövde editörü boş) geçti; test dosyası repoda kalmadı.
Typecheck ve arayüz build'i temiz, testler 798/799; kalan `cards-api.test.ts` dosya izleme testi (sandbox, EMFILE).

**Denenmedi:** gerçek tarayıcı (sandbox headless Chromium'u açtırmıyor). Merge'den önce karttaki adımlar tarayıcıda, `npm test` sandbox dışında.

**QA** (2026-12-24): iki kriter de geçti; kod değişmedi. Derlenmiş panel, gerçek sunucu ve gerçek tarayıcı (BrowserOS neo), geçici proje: "Denenmedi" kalan tarayıcı adımları böylece denendi.
- Kart detayı, `size: "5"`: girip çıkmak bir şey değiştirmez (Kaydet kapalı); `5` yazıp çıkınca hata kalkar, kaydedince dosyada `size: 5`, satırdaki YAML yorumu durur.
- Kart detayı: `5.5` → "tam sayı olmalı"; `5.0` → `5`; `abc` → "sayı olmalı"; `[integer, null]` alanda `1.5` hata, boş temiz; `number` alanı `3.25` alır.
- Yeni kart: `5.5` → hata, kart oluşmaz, odak o alana gider; `6` yazıp kutudan çıkmadan tek tık → kart `size: 6` ile oluşur.
- Typecheck ve build temiz, build sonrası testler 798/799. Kalan `cards-api.test.ts` dosya izleme testi (sandbox, EMFILE); `card-work.test.ts` build yapılmamışsa da düşer. Merge'den önce build ve sandbox dışında `npm test`.
- Yeni bulgu: sayı listesindeki hatalı öğe uyarısız geçiyor, [[JOB-110]].

- panel: review → done · work.merge · 2026-12-24 20:19
