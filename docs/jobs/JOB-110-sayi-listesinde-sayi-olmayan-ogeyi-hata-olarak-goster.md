---
title: Sayı listesinde sayı olmayan öğeyi hata olarak göster
status: done
created: 2026-12-24
plan: PLAN-016
story: STORY-007
---

[[JOB-092]] QA'inde bulundu, gerçek tarayıcıda. [[JOB-092]] kapsamı dışında: o yalnız tek değerli sayı alanını kapsıyor.

**Adımlar:** şemada `counts: {type: array, items: {type: integer}}` olan sınıf → Yeni kart → zorunlu alanlar dolu, `counts` kutusuna `1, 2.5, x` → Oluştur.

**Olan:** alanda hata çıkmaz, kart `[1, 2.5, x]` ile oluşur; `orange-factory validate` "/counts/1 must be integer", "/counts/2 must be integer" der.

**Olması gereken:** tek değerli alandaki gibi: alanın altında hata çıkar, kart oluşmaz. Kart detayı hatayı gösterir, kaydetmeyi engellemez ([[AD-010]]).

**Yer:** `web/src/cards/field-value.ts` `numberError` yalnız alanın kendi tipine bakıyor, `items`'a bakmıyor.

**Doğrulama:** `1, 2.5`, `1, x` ve `1, 2` için test; `items: {type: number}` alanı `2.5` alır; tarayıcıda yukarıdaki adımlar.

- panel: todo → doing · work.start · 2026-12-25 02:50

## Yapılan

- `numberError` sayı listesinin öğelerine de bakar. Alanın altında "Her öğe sayı olmalı" ya da "… tam sayı olmalı" çıkar, yeni kart formu kartı oluşturmaz. Kart detayı ve Dosyalar'daki özellikler hatayı gösterir, kaydetmeyi engellemez ([[AD-010]]).
- Yeni kart formu sayı listesinin altında da hata satırına yer ayırır; hata çıkınca Oluştur düğmesi kaymaz.
- `docs/spec.md` güncellendi.

**Test:** `1, 2.5`, `1, x`, `1, 2` ve `items: {type: number}` ile `2.5` testleri eklendi, geçiyor. Typecheck ve build temiz. Tüm testlerde yalnız `cards-api.test.ts` dosya izleme testi düşüyor (EMFILE); eski kodda da aynı hatayla düşüyor.

**Denenmedi:** karttaki tarayıcı adımları. Sandbox headless Chromium'u açtırmıyor (Mach port izni).

**Kapsam dışı, önceden var olan:** `items: {type: integer, enum: [1, 2]}` listesinde `1, 2` metin olarak kaydedilir (`["1", "2"]`), hata çıkmaz.

## QA: kaldı

2026-12-25. Derlenmiş panel, gerçek sunucu, gerçek tarayıcı (BrowserOS neo), geçici proje. Karttaki ölçütler geçti; "Oluştur düğmesi kaymaz" tutmuyor.

**Sorun: hata kalkarken Oluştur düğmesi kayıyor, tık kaybolabiliyor.** Yeni hata metinleri dar sütunda iki satıra sarıyor (34px), ayrılan yer tek satır (17px).

- **Adımlar:** pencere 1228×868, TR ya da EN → `counts: {type: array, items: {type: integer}}` ve ikinci bir isteğe bağlı alanı olan sınıf → Yeni kart → başlık dolu → `counts` kutusuna `1, 2.5`, Enter (hata çıkar) → `1, 2` yap, kutudan çıkmadan Oluştur düğmesinin alt kenarına (alttan 4px) bir kez tıkla.
- **Olan:** hata kalkınca düğme basılıyken 8,5px yukarı kayar, tık kaybolur, kart oluşmaz. İki dilde de. Düğmenin ortasına tıklayınca kart oluşur.
- **Olması gereken:** düğme yerinde kalır, kart tek tıkla oluşur.
- **Öneri:** `itemNotNumber` ve `itemNotInteger` metinlerini tek satıra sığacak kadar kısalt. Ölçülen sütunda bir satıra yaklaşık 33 karakter sığıyor; ör. "Her öğe tam sayı olmalı".

**Geçenler:**
- Yeni kart: `1, 2.5, x`, `1, 2.5` ve `1, x` → alanın altında hata, kart oluşmaz, odak o alana gider. `1, 2` → kart oluşur.
- `items: {type: number}`: `2.5` geçer, `2.5, y` hata verir.
- Kart detayı: dosyadaki `[1, 2.5, x]` hatalı görünür; `1, 2.5` yapıp kaydetmek engellenmez.
- Typecheck ve build temiz. Testler 896/897; kalan `cards-api.test.ts` dosya izleme testi (sandbox, EMFILE). Eklenen testler yeterli, QA kod değiştirmedi.

**Denenmedi:** Dosyalar'daki özellikler görünümü tarayıcıda (aynı `FieldInput`'u kullanıyor).

- panel: review → doing · work.send_back · 2026-12-25 03:21

## QA sonrası düzeltme

- **Kayan düğme:** hata metinleri tek satıra sığacak kadar kısaldı. TR "Her öğe sayı olmalı" / "Her öğe tam sayı olmalı", EN "Use only numbers" / "Use only whole numbers". En uzunu 24 karakter; QA'in ölçüsüne göre (33 karakter) en dar sütuna (220px) yaklaşık 25 sığar, bu bir hesap, ölçüm değil.
- **Test:** ilgili testler yeni metinlerle geçiyor, typecheck ve build temiz.
- **Denenmedi:** tarayıcı (sandbox). QA'in düğme kenarına tıklama adımları iki dilde yeniden denenmeli.

## QA: geçti

2026-12-25, ikinci tur. Derlenmiş panel, gerçek sunucu, headless Chromium, geçici proje.

- **Kayan düğme düzeldi:** önceki turun adımları TR ve EN'de, altı pencere genişliğinde (390–1440px) ve üç hatalı girdiyle (`1, 2.5`, `1, x`, `items: number` için `2.5, y`) denendi. 36 denemenin hepsinde düğme 0px kaydı, kart tek tıkla oluştu. Kontrol: iki satırlık bir metin konunca aynı deneme 7,5px kaymayı ve kaybolan tıkı yakaladı.
- **Dar sütun:** 360–1300px pencerelerde en uzun TR metni en dar sütunda da (221px) tek satır.
- **Yeni kart:** `1, 2.5, x` → alanın altında hata, kart oluşmaz. Hatalı girdilerde odak o alana gider.
- **Kart detayı ve Dosyalar'daki özellikler (Editör):** dosyadaki `[1, 2.5, x]` hatalı görünür; hâlâ hatalı bir değer kaydedilebilir ([[AD-010]]).
- **Testler:** typecheck ve build temiz, 896/897. Kalan, `cards-api.test.ts` dosya izleme testi (sandbox, EMFILE); merge'den önce sandbox dışında `npm test` çalıştırılmalı.

QA kod değiştirmedi. Değişiklikler henüz commit edilmedi.

- panel: review → done · work.merge · 2026-12-25 14:15
