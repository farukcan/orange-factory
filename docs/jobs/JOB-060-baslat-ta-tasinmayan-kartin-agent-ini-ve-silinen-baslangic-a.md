---
title: "Akıştaki dört sapmayı düzelt: Başlat agent'ı, başlangıç aşaması, dar select'ler, Geri gönder hedefi"
status: done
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

- panel: todo → doing · work.start · 2026-12-21 01:30

## Yapım (2026-12-21, branch `of/JOB-060`)

1. `StartWorkDialog`: "Kartı taşı" kapalıyken agent ve `by_agent` cümlesi kartın şu anki aşamasından. Prompt elle
   yazılmadıkça, agent elle seçilmedikçe kutuyu izler (`useSessionFields`'ın `firstAgent`'ı artık seçim yapılana dek geçerli).
2. `removeStage` başlangıç aşamasını silmez; `StageRow`'da silme düğmesi kapalı, ipucu "önce başka aşamayı başlangıç seç".
3. `.flow-editor select { width: auto; }`: select en uzun seçeneği kadar geniş, tablo yatay kayar.
4. `sendBackTarget` (`card-work.ts`): aşamanın agent'ı varsa onun son oturumu, yoksa yeni oturum; aşamada agent yoksa son oturum.
   [[SPEC-004]] "Davranış" ve "Akış sayfası" güncellendi.

Doğrulama: typecheck temiz; `vitest` 185/188 (kalan 3 hata o oturumun sandbox'ında: port listen EPERM, file events, CLI; sandbox'sız koşuda 188/188, [[MTG-005]]);
build temiz (sandbox'ta vite `--configLoader runner` ile). Madde 3 tarayıcıda, derlenmiş CSS ve `StageRow` ile aynı tabloda
~1230px'de bakıldı: önce select 39–77px (metin 68–107px ister), sonra 93–156px, tablo 1334px ve kayıyor. Panel sandbox'ta
port açamadığı için (`listen EPERM`) panelin kendisinde elle denenmedi.

- panel: doing → review · work.review · 2026-12-21 01:39
- panel: review → done · work.merge · 2026-12-21 01:40

Madde 3 panelin kendisinde denendi (2026-12-21, projenin geçici kopyası, gerçek panel, tarayıcı): akış sayfasında 21 select,
hiçbiri kırpılmıyor (93–155px, her biri en uzun seçeneğinden geniş); tablo 1315px, 1228px pencerede `overflow-x: auto` ile kayıyor.
Dar ekran (≤760px) denenmedi. Başlangıç aşamasının silme düğmesine bakılmadı (testle örtülü).
