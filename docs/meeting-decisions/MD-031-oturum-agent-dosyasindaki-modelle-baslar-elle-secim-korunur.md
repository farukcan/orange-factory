---
title: Oturum agent dosyasındaki modelle başlar; elle seçim korunur
status: active
created: 2026-12-24
meeting: MTG-008
---

**Karar:** agent dosyasında `model` yazıyorsa oturum o modelle başlar.

- **Başlat dialog'u:** insanın elle seçtiği model > seçili agent'ın modeli > bugünkü varsayılan (`opus`). Agent değişince model de değişir; elle seçilmişse değişmez. Alanın altında modelin nereden geldiği yazar.
- **Otomatik akış:** aşama agent'ının modeli > zinciri **başlatan** oturumun modeli. Bir önceki aşamanınki değil: yoksa QA'nın `sonnet`'i, modeli yazmayan sonraki agent'a geçer.
- **"Modeli yok" sayılanlar:** alan boş, `inherit` ya da panelin model listesinde olmayan bir ad.
- **Kapsam dışı:** effort ve izin modunun agent'tan gelmesi, sürdürülen oturumda eski modeli hatırlamak.

**Neden:** panel her oturuma `--model` veriyor; dialog hep `opus` ile açılıyor, zincir önceki oturumun ayarını kopyalıyor. `qa.md` ve `developer.md` `sonnet` dediği halde uygulanmıyor.

**[[HD-007]]'nin model kısmı değişir:** orada model zinciri başlatan oturumdan geliyordu. Bu isteği [[IDEA-013]]'te insan yazdığı için yeni insan kararı açılmadı. Hesap, izin modu, effort ve döngü koruması aynı kalır.

**İtiraz:** yok (5-0).

**Etkilediği işler:** [[JOB-113]] ([[SPEC-004]]'ü de günceller), [[JOB-116]].
