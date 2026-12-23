---
title: Sidebar'a + butonlarını ekle
status: done
created: 2026-12-23
plan: PLAN-016
story: STORY-006
---

[[MD-024]]'teki tablo ve kurallar uygulanır.

## Yapılacaklar

1. `web/src/router.ts`: `sessions`, `agents`, `cards` route'larına `new` parametresi (`cards`'ta `view` ile birlikte çalışır); parametreyi `replaceState` ile silip dinleyicileri uyaran helper.
2. `SessionsPage.tsx`, `CardClassPage.tsx`, `NewAgentSkill.tsx`, `StartMeeting.tsx`: dialog parametreyle de açılsın, kapanınca parametre silinsin.
3. `Sidebar.tsx` ve `ClassNav.tsx`: linkin kardeşi `+` butonu, CSS ve TR / EN `aria-label` ("Yeni kart: Hikâyeler").
4. Kapanınca odak `+` butonuna dönsün. Sayfa değiştiği için kendiliğinden olmaz.
5. `docs/spec.md`'nin ilgili bölümünü güncelle.

**Doğrulama:** route'un okunması ve silinmesi için test; [[STORY-006]] ölçütleri tarayıcıda, yalnız klavyeyle ve dar ekranda denenir.

**Sonuç:** 5 madde yapıldı. Typecheck ve build temiz, 216 testin 214'ü geçti. Geçmeyen ikisi (`port.test.ts` port dinleme, `cards-api.test.ts`
dosya izleme) değişiklikten önce de agent sandbox'ında kalıyordu: merge'den önce sandbox dışında `npm test` çalıştırılmalı.
[[STORY-006]] ölçütleri Chromium'da denendi (yalnız klavye, 390 px dokunmatik, kaydedilmemiş değişiklik uyarısında ret ve kabul). Panel server'ı
sandbox'ta açılamadığı için API cevapları kayıtlıydı; canlı oturum sayaçlarıyla ve gerçek kayıtla denenmedi.
- Odak `+`'ya ek kod olmadan dönüyor: buton sidebar'da kaldığı için tarayıcının `<dialog>` davranışı yetiyor.
- Bilinen sınır: `+`'ya zaten o sayfadayken basılırsa geçmişte aynı sayfadan iki kayıt kalır; Geri'ye iki kez basmak gerekir, dialog açılmaz.

**QA (2026-12-23):** [[STORY-006]]'nın 7 ölçütü de geçti. Chromium'da, gerçek API kodu ve kopya bir projeyle denendi (server port açmadan
çağrıldı); gerçek kart kaydı, 13 `+`'nın hepsi, Geri / İleri, yenileme, ret ve kabul, klavye, 390 px dokunmatik dahil. Denenmedi: canlı oturum
sayaçları, oturum ve toplantının gerçekten başlatılması, Safari / Firefox. `npm test` yine 214/216; kalan ikisi sandbox'ın port ve dosya izleme sınırı.
Bulgu: uzun sınıf adında sayaç boşluğu daraldı ([[JOB-076]]).

- panel: todo → doing · work.start · 2026-12-23 18:19
- panel: review → done · work.merge · 2026-12-23 18:38
