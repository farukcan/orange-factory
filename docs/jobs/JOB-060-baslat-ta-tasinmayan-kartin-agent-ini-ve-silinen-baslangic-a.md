---
title: "Akıştaki dört sapmayı düzelt: Başlat agent'ı, başlangıç aşaması, dar select'ler, Geri gönder hedefi"
status: todo
created: 2026-12-21
---

[[SPEC-004]] review'ında ([[JOB-059]]) ve elle testinde kalanlar:

1. **Başlat dialoğu** ([[JOB-057]], `web/src/work/StartWorkDialog.tsx`): "Kartı taşı" kapatılınca kart yerinde kalır, ama agent
   ve `by_agent` cümlesi yine geçişin hedef aşamasından gelir. Spec: kartın oturum boyunca **duracağı** aşama. Kutu kapalıyken
   agent ve cümle kartın şu anki aşamasından gelsin (agent ya da prompt elle değiştirilmediyse).
2. **Akış sayfası, başlangıç aşaması** ([[JOB-056]], `shared/flow.ts` `removeStage`): yeni kartın başladığı aşama silinince
   `default` da gider; alan zorunluysa `card new` geçersiz kart açar. Öneri: başlangıç aşamasının silme düğmesi, kartı olan
   aşamadaki gibi kapalı olsun (insan önce başka aşamayı başlangıç seçer).
3. **Akış sayfası, dar select'ler** ([[JOB-056]], `web/src/flow/StageRow.tsx`, `web/src/styles/cards.css`): ~1230px genişlikte
   agent ve geçiş select'leri aşama adını kesiyor ("d", "re", "toc"); hangi aşamanın seçili olduğu okunmuyor. Select'lere en
   kısa aşama adını gösterecek en az genişlik; tablo zaten yatay kayıyor.
4. **Geri gönder hedefi** ([[JOB-058]], `web/src/work/SendBack.tsx`): varsayılan hedef worktree'nin son oturumu. Otomatik
   zincirden sonra bu, `review` aşamasının agent'ı (`qa`) olur; düzeltme notu reviewer'a gider. Öneri: geri gönderilen aşamanın
   agent'ı (`work.agents`) varsa varsayılan hedef o agent'ın son oturumu, yoksa "yeni oturum" (o da aşamanın agent'ını seçili
   getirir); aşamada agent yoksa bugünkü gibi son oturum. Spec'in "Davranış" bölümü de buna göre güncellenir.

**Doğrulama:** 1, 2 ve 4 için test (`test/stage-agent.test.ts`, `test/flow.test.ts`); 3 tarayıcıda bakılarak (elle test:
geçici kopyada panel); typecheck, test, build, `validate docs` temiz.
