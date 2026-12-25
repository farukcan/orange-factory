---
title: Sayı kutusuna yazılan geçersiz metni sessizce yok sayma
status: done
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

**Yapıldı:** geçersiz metin alanın değeri olur, iki formda da altında "Bu alan sayı olmalı" çıkar; yeni kart formu kartı oluşturmaz.
Kart detayı kaydetmeyi engellemez ([[AD-010]]).

**Doğrulandı:** `abc`, `1e`, boş ve `5` testte ve tarayıcıda (build edilmiş arayüz, API yanıtları dosyadan: sandbox port açtırmıyor).
`port.test.ts` ve `cards-api.test.ts` dosya izleme testi sandbox'ta çalışmıyor (EPERM, EMFILE); sandbox dışında koşulmadı.

**QA** (2026-12-23): kriterler geçti. Derlenmiş arayüz, taklit API; yakalanan istek ayrıca gerçek sunucu koduna verildi.
- Yeni kart: `abc` ve `1e` → hata, istek yok; `5`'e düzeltince tek tıkla `max_rounds: 5`; boş → `null`, default yazılmaz.
- Default'suz zorunlu sayıda `abc` → "sayı olmalı"; boş → "boş olamaz".
- Kart detayı: `abc`, `1e` → hata; kaydedince dosyaya `abc` gider ([[AD-010]]).
- Typecheck ve build temiz, testler 679/681; kalan ikisi sandbox'tan (EPERM, EMFILE): merge'den önce sandbox dışında `npm test`.
- Kalan kenarlar: [[JOB-092]].
- [[JOB-075]] aynı dosyayı (`FieldInput.tsx`) değiştiriyor: merge'de çakışabilir. Onun yer ayırması yalnız zorunlu alanlarda; isteğe bağlı sayı
  alanında hata kalkınca düğme yine 10,5 px kayıyor, birleşince denenmeli.

- panel: review → doing · work.send_back · 2026-12-24 01:11

**Merge** (2026-12-24): main bu branch'e alındı (`6c26e62`), `FieldInput.tsx` çakışması çözüldü, iki işin davranışı da duruyor.
Yeni kart formunda sayı alanları hata satırının yerini baştan ayırır (isteğe bağlı olanlar da), Oluştur kaymasın diye.
Typecheck ve build temiz, testler 716/718 (kalan ikisi yine sandbox'tan). **Tarayıcıda denenmedi:** sandbox headless Chromium'u açtırmıyor.
Denenecek: isteğe bağlı sayı alanına `abc`, sonra `5`, kutudan çıkmadan Oluştur'a tek tık.

- panel: doing → review · work.review · 2026-12-24 01:13

**Merge sonrası QA** (2026-12-24): geçti, kod değişmedi. Gerçek `NewCardDialog` ve `CardForm` geçici bir DOM'da (happy-dom, taklit API,
gövde editörü yerine boş bileşen) çalıştırıldı; test dosyası repoda kalmadı.
- İsteğe bağlı, default'lu ve zorunlu sayıda `abc` ve `1e` → hata, istek yok; kutudan çıkmadan `5` ve tek tık → tek istek, değer `5`.
- Hata kalkınca satırı yerinde kalıyor; yer ayırma kapatılınca aynı deneme düşüyor.
- Boş: isteğe bağlıda `null`, default'suz zorunluda "boş olamaz". Kart detayında `abc`, `1e` hata verir, `5` kaldırır.
- Typecheck ve build temiz, testler 716/718 (`port.test.ts` ve `cards-api.test.ts`, sandbox: EPERM, EMFILE). Güncel main ile çakışma yok.
- **Hâlâ açık:** düğmenin piksel olarak kaymadığı gerçek tarayıcıda ölçülmedi (headless Chromium sandbox'ta açılmıyor); merge'den önce sandbox dışında `npm test`.

- panel: review → done · work.merge · 2026-12-24 01:44
