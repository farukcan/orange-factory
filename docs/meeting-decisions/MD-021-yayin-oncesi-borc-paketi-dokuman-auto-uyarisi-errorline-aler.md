---
title: "Yayın öncesi borç paketi: doküman, auto uyarısı, ErrorLine alert"
status: active
created: 2026-12-21
meeting: MTG-005
---

**Karar:** M10 yayınlanmadan önce tek paket (tek JOB) olarak şunlar yapılır; sıra [[HD-008]]'e bağlıdır:

1. `docs/spec.md` §9'a M10 satırı (PLAN-014, [[SPEC-004]]).
2. `docs/knowledge/` için kısa KNW kartları: Ürün, Hedef kitle, Stack ve ilkeler. İçeriği `docs/spec.md`'ye link verir, kopyalamaz.
3. Agent'ı bulunamayan `auto` aşama insana görünür olur (akış sayfasında aşama rozeti; kartta bir satır). Şimdi yalnız `console.warn`.
4. `ErrorLine`'a `role="alert"` (kayıt, merge, discard hataları ekran okuyucuya ulaşsın).
5. JOB-060 madde 3 panelin kendisinde (gerçek tarayıcı, dar ekran, uzun agent adı) elle denenir.
6. Kartlardaki "vitest 185/188, 3 bilinen sandbox hatası" notu güncellenir: developer `npx vitest run` ile 188/188 gördü; architect aynı koşuda 3 `listen EPERM` hatası anlattı. Hangi ortamda düştüğü yazılır.

**Neden:** dört katılımcı da ilk üçünü ayrı ayrı buldu; hepsi ucuz ve geri alınabilir. Knowledge boşken CLAUDE.md agent'lara "oku" diyor. `auto`'nun sessiz başlamaması SPEC-004'ün bilinen sapması, kullanıcı kartın neden başlamadığını göremiyor.

**İtirazlar:** developer ve architect `ErrorLine`'ın yan etkisini ölçmedi; designer bunu developer'a sordu. Aynı anda birden çok hata gösteren ekran varsa `role="alert"` gürültü yapabilir: JOB'da kontrol edilir.

**Etkilediği işler:** `docs/spec.md`, `docs/knowledge/`, `docs/specs/SPEC-004-*`, `web/src/components/ui.tsx`, akış sayfası, `server/work/` (auto başlatma).
