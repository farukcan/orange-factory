---
title: "M9: karttan oturum başlatma, kartı anan oturumlar ve değişen dosyalar"
status: active
created: 2026-12-16
meeting: MTG-002
---

**Karar:** Sıradaki milestone M9, kapsamı dört özellik. Sıra:

1. **Değişen dosyalar** (M): oturum sayfasında, o oturumun düzenlediği dosyaların listesi ve diff'i ([[MD-007]]).
2. **Karttan oturum başlat** (S): JOB ve STORY kart sayfasında buton; `StartDialog` kart id'si ve yolu prompt'a yazılmış olarak açılır ([[MD-006]]).
3. **Bu kartı anan oturumlar** (S): kart sayfasında, mevcut `/api/sessions/search` ve `SearchHits` ile; tıklanınca yüklenir ([[MD-005]]).
4. **Overview'a "biten oturum" satırı**: insan kararıyla eklendi ([[HD-004]]). "Görüldü" bilgisinin nerede tutulacağı ve maliyeti M9 planında netleşecek.

**Sıra değişti (insan, 2026-12-16):** önce worktree işi yapılacak ([[SPEC-003]]). Madde 2 oraya taşındı; 1, 3 ve 4 ondan sonra.

M9, [[JOB-037]] kapanmadan başlamayacak: tek seferde tek milestone ([[MD-001]] ile aynı ilke).

**Gerekçe:** İlk üçü mevcut parçaların üstüne kurulur, yeni şema alanı istemez. Kart ile oturum arasındaki elle kopyalamayı kaldırır ve "bu oturum ne yaptı?" sorusunu cevaplar. Karttan başlat prompt'a kart id'sini yazdığı için anan oturumlar araması da onu bulur; sıra bu yüzden böyle.

**İtirazlar:** researcher: insanın JOB/STORY/FEAT id'siyle başlattığı oturum sayısı 0, yani karttan başlatmanın kullanım kanıtı yok. product-manager ve architect: buton olmadığı için 0 beklenen sonuç; S boyutunda deneme olarak girsin, M9'dan sonra ölçülsün. designer: karttan başlat en sona kalsın. product-manager ve architect "biten oturum" satırını M9'da istemiyordu; kararı insan verdi.

**Etkilediği işler:** `web/src/pages/CardPage.tsx`, `web/src/pages/OverviewSessions.tsx`, `web/src/session/`, `server/sessions/`. M9 planı açılınca `docs/spec.md` §4 ve §9 güncellenecek; §10 aynı kalır.
