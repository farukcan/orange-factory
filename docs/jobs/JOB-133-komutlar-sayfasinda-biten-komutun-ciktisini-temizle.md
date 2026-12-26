---
title: Komutlar sayfasında biten komutun çıktısını temizle
status: done
created: 2026-12-26
---

İnsan isteği (2026-12-26): Komutlar sayfasında komutların çıktısı hep ekranda kalıyor, temizleyecek bir düğme yok. İlgili: [[FEAT-013]], [[SPEC-006]], [[JOB-102]].

**Neden kalıyor:** her tarifin son çıktısı panel kapanana kadar server belleğinde durur (`server/recipe-runs.ts`, `runs`). Yalnız sayfada gizlemek yetmez: yenileyince geri gelir.

## Yapılacaklar

1. Biten her çalıştırmanın çıktı alanında, çıkış kodunun yanında "Temizle" düğmesi. Basınca çıkış kodu ve çıktı birlikte kalkar, tarif satırı hiç çalışmamış gibi görünür. Onay sorulmaz.
2. Düğme yalnız biten çalıştırmada görünür; çalışan ya da durdurulan tarifte yok. Listede satırı kalmamış tariflerin çıktısında da (`OtherRuns`) bulunur.
3. Server: `POST /api/recipes/clear`, adı verilen biten çalıştırmayı `runs`'tan siler. Bitmemiş çalıştırmada 409.
4. Canlı akış silmeyi de bildirir: açık olan diğer sekmelerde de çıktı kalkar. Bugünkü mesaj (`RecipeRunMessage`) yalnız var olan çalıştırmayı anlatabiliyor.
5. TR / EN metinler, düğmenin `aria-label`'ında tarif adı. [[SPEC-006]] ve `docs/spec.md` güncellenir.

**Dikkat:** `RunButton` (`web/src/commands/RecipeTable.tsx`), tıklama anındaki son çalıştırma değişene kadar kapalı kalır. İlk kez çalıştırılan tarif temizlenince "son çalıştırma" yeniden `null` olur ve Çalıştır kapalı kalabilir; buna göre düzeltilmeli.

**Kapsam dışı:** hepsini birden temizleme, çalışırken çıktıyı temizleme, otomatik temizleme.

## Doğrulama

- Test (`test/recipe-runs.test.ts`): biten çalıştırma silinir ve akışta bildirilir; çalışan tarifte 409, çıktısı durur; temizlenen tarif yeniden çalışır ve yalnız yeni çıktı gelir.
- Tarayıcı (headless): Temizle'den sonra sayfa yenilenince çıktı geri gelmez; ikinci sekmede de kalkar; ilk kez çalıştır → temizle → yeniden çalıştır sırası çalışır.

- panel: todo → doing · work.start · 2026-12-26 01:40

## Sonuç (2026-12-26, developer)

Kod `of/JOB-133` dalında, commit'lenmedi (merge sırasında panel commit'ler). `docs/spec.md` dalda, [[SPEC-006]] güncellendi.

- `typecheck` ve `build` geçti. `test/recipe-runs.test.ts`: 15/15.
- Bütün testler: 1156/1157. Düşen `test/cards-api.test.ts` "reports a changed project file…" sandbox'taki `EMFILE` hatası; o dosyaya ve `server/events.ts`'e dokunulmadı.
- Çalışan panelde HTTP ile: ikinci akış silmeyi aldı, yeni bağlanan akışa çıktı gelmedi, çalışan tarifte 409.
- Çalıştır → temizle → yeniden çalıştır: geçici bir `jsdom` testiyle `RecipeTable` üzerinde geçti (test kalıcı değil).
- **Yapılamadı:** headless tarayıcı kontrolü. Sandbox Chromium'u açtırmıyor (`MachPortRendezvousServer: Permission denied`). Görünüş (düğmenin yeri) gözle doğrulanmadı.
- Temizle düğmesi basılınca kalktığı için klavye odağı sayfaya düşer.

## QA (2026-12-26)

QA: geçti

Commit'lenmemiş diff beş maddeye karşı kontrol edildi; hepsi karşılanıyor.

- `typecheck`, `build` geçti. Bütün testler 1156/1157; düşen tek test developer'ın bildirdiği sandbox `EMFILE` hatası (`test/cards-api.test.ts`).
- Headless Chromium (`--single-process` ile açıldı), çalışan panel, geçici proje:
  - İlk kez çalıştır → Temizle → yeniden çalıştır (art arda da) çalışıyor, yalnız yeni çıktı geliyor; Çalıştır açık kalıyor.
  - Yenileyince çıktı gelmiyor; ikinci sekmede de kalkıyor.
  - Çalışan ve durdurulan tarifte düğme yok; API 409.
  - Hata kodu, sinyalle biten, boş çıktı, 5000 satır, parametreli (dialog) tarif: temizleniyor.
  - Klavye (Enter), çift tıklama, istek düşünce (hata görünür, çıktı kalır): sorun yok.
  - `OtherRuns` (listeden düşen tarif): düğme var, bölüm kalkıyor.
  - Görünüş: açık, koyu ve 390 px'te düğme çıkış kodunun yanında.
- Teste ek: temizlenen çalıştırma sonradan açılan akışa gelmiyor (`test/recipe-runs.test.ts`).
- Otomatik testi olmayan: `RunButton`'ın temizlemeden sonra açık kalması (projede DOM test ortamı yok); tarayıcıda doğrulandı.
- Not (hata sayılmadı): Temizle'den sonra klavye odağı `body`'ye düşüyor.
- Kapsam dışı bulgu: açık temada çıktı yazısı okunmuyor, `main`'de de var → [[JOB-134]].

- panel: review → done · work.merge · 2026-12-26 01:49
