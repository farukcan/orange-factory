---
title: Sidebar'a + butonlarını ekle
status: doing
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

- panel: todo → doing · work.start · 2026-12-23 18:19
