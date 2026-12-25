---
title: Parametreli ve onay isteyen tarifler için modal ekle
status: done
created: 2026-12-24
plan: PLAN-018
---

[[JOB-102]]'ten sonra. Tasarım: [[SPEC-006]] "Parametre modalı".

## Yapılacaklar

1. Modal: zorunlu alan işareti, metin varsayılanı dolu, ifade varsayılanında "just hesaplar". `*` ve `+` parametrede her satır bir argüman.
2. Değerleri argüman listesine çeviren saf fonksiyon; sayı ve sıra kuralları server'da da denetlenir.
3. `[confirm]` olan tarif, justfile'daki soruyu gösterip onay ister; onaylanınca `--yes`. Onay server'da da şart.
4. Bayraklı parametresi (`[arg(long)]`) olan tarif listede kalır, çalıştırılamaz, nedeni yazar.
5. Modal, değerlerin komuta olduğu gibi girdiğini söyler.
6. TR / EN metinler, `docs/spec.md`.

**Doğrulama:** argüman fonksiyonuna test (boşluk, tırnak, boş `+`, ifade varsayılanından sonra dolu alan, fazla argüman); onaysız `[confirm]` reddedilir. Kabul 3, 4 ve 7 tarayıcıda.

- panel: todo → doing · work.start · 2026-12-25 01:31

## Sonuç (2026-12-25)

- **Modal:** `web/src/commands/RunDialog.tsx`. Argüman kuralı `shared/recipe-arguments.ts`'te; form ve server aynı fonksiyonu çalıştırır. Dump okuma `server/just-dump.ts`'e ayrıldı.
- **Onay:** `just --yes` bağımlı tariflerin `[confirm]`'ini de onaylıyor. Modal hepsinin sorusunu gösterir, server gösterilmemiş ya da değişmiş soruyu reddeder ([[AD-020]]). [[JOB-102]]'deki QA notu böyle kapandı.
- **Sıra kuralı:** ifade varsayılanlı alan boşken, ondan sonraki metin varsayılanı değiştirilmediyse hata olmaz; ikisi de `just`'a bırakılır.
- **Testler:** `test/recipe-arguments.test.ts` yeni; `test/just.test.ts` ve `test/recipe-runs.test.ts` genişledi. Typecheck temiz. Tam takımda yalnız bilinen `cards-api` file events testi (`EMFILE`, sandbox) kırık.
- **Tarayıcıda, gerçek panelle (kabul 3, 4, 7):** zorunlu alan boşken düğme kapalı; `it's "a b"` tek argüman gitti; onaylı tarif onaysız 422; fazla parametre 422; olmayan ad 404. 390 px genişlikte modal sığıyor.
- **Tarayıcıda yeniden denenmedi:** onayın tarif adı yerine soruya bağlanması (review sonrası). Server tarafı test ve gerçek panele HTTP isteğiyle doğrulandı.
- **Bilinen sınırlar:** satır sonu içeren metin varsayılanı alan düzenlenince satır sonunu kaybeder. Sorusu ifade olan `[confirm]`'in metni gösterilemez.
- **Denenmedi:** Türkçe arayüz ve koyu tema tarayıcıda, Linux, eski `just` sürümleri.

## QA: geçti (2026-12-25)

Gerçek panel ve `just` 1.59 ile, boşluk içeren bir proje klasöründe; API ve tarayıcıdan.

- **Kabul 3:** zorunlu alan boşken düğme kapalı, server da 422. `it's "a b"` tek argüman gitti. `*` ve `+` alanında her satır bir argüman; boş `+` reddedildi. İfade varsayılanı boşken sonraki alan doldurulunca form hangi alanın eksik olduğunu yazıyor, server 422.
- **Kabul 4:** onaysız, eksik ya da başka soruyla gelen onay 422. Bağımlı, `&&` ile sonra çalışan ve gizli tariflerin soruları modalda göründü. Modal açıkken justfile'daki soru değiştirildi: eski onay tarayıcıda da reddedildi, komut çalışmadı.
- **Kabul 7:** olmayan ad, gizli tarif ve takma ad (alias) 404; fazla parametre 422.
- **Bayraklı parametre:** `long` ve `short` ikisi de listede, nedeni yazıyor, server 422.
- **Kenar durumlar:** `--list`, `--` ve `x=y` değerleri düz argüman kaldı; NUL ve metin olmayan değer 400; 100.000 karakterlik değer ve 49.000 satır çalıştı; `pattern`'e uymayan değerde `just`'ın hatası çıktıda göründü. `set lists` ile `[arg(max)]` aşılınca `just` reddediyor, fazlası ikinci tarif olarak çalışmıyor. Başka yerden başlatılan tarifte modal kapanmadı, yazılan değer durdu, 409 göründü.
- **Sonuç'ta "denenmedi" yazanlardan:** Türkçe arayüz, koyu tema ve onayın soruya bağlanması tarayıcıda denendi, doğru.
- **Test:** `test/recipe-runs.test.ts`'e bir test eklendi: `&&` ile çalışan gizli tarifin ve modüldeki tarifin onayı, gerçek `just` ile. Typecheck temiz. Tam takımda (bu test eklenmeden önce) 877 test geçti, yalnız bilinen `cards-api` file events testi (`EMFILE`, sandbox) kırık.
- **Küçük, engel değil:** 390 px genişlikte 48 karakterlik boşluksuz parametre adı modalı yana kaydırıyor; `.run-questions li`'deki `overflow-wrap: anywhere` alan adında ve durum satırında yok.
- **Denenmedi:** modal açıkken listenin kendiliğinden yenilenmesi (sandbox'ta dosya izleme `EMFILE` veriyor), Linux, eski `just` sürümleri.

- panel: review → done · work.merge · 2026-12-25 02:48
