---
title: Kart sayfasında o kartı anan oturumları kendiliğinden listele
status: done
created: 2026-12-22
plan: PLAN-015
---

[[PLAN-015]] madde 1. Bugün kart sayfası yalnız kartın worktree'sinde çalışan oturumları gösterir (`web/src/work/WorkPanel.tsx`).

- Kart sayfasına "Bu kartı anan oturumlar" bölümü: `GET /api/sessions/search?q=<ID>` sonucu, Oturumlar sayfasındaki `SearchHits` ile.
- Bölüm sayfa açılınca kendiliğinden yüklenir; kartın kalanını bekletmez. ([[MD-005]] "tıklanınca" diyordu; [[HD-009]] sonrası soru turu bunu değiştirdi.)
- `WorkPanel`'de zaten görünen oturumlar tekrar listelenmez.
- Arama kullanıcı mesajlarına ve Claude'un metnine bakar, tool çağrılarına bakmaz: kart dosyasını hiç adını anmadan düzenleyen oturum görünmez.
- Kanban'da rozet yok ([[MD-005]]).

**Doğrulama:** ana klasörde ve terminalde açılıp kart id'sini anan birer oturum kartta görünür, tıklayınca mesaja gider;
anan oturum yoksa ve arama hata verirse ne göründüğü denenmiş; büyük transcript'lerle ilk yükleme süresi ölçülüp buraya yazılmış.

## Sonuç

**Yapılan** (`8b29175`): kartın yanına, link'lerin ve silme düğmesinin altına (uzayınca onları aşağı itmesin) "Bu kartı anan oturumlar"
(`web/src/work/Mentions.tsx`). Sayfa açılınca mevcut arama hook'uyla (300 ms bekleme dahil) yüklenir; oturumlar son
etkinliğe göre, ad, agent, durum ve `SearchHits` parçalarıyla. Kartın worktree'sindeki oturumlar tekrarlanmaz. Yüklenme,
boş ve hata durumları var. Oturum satırı `SessionLine` olarak çalışma bölümüyle ortak. Spec §4 güncellendi. [[AD-001]].

**Doğrulanan:** iki `tsc` ve vite build temiz; vitest son koşuda 197/199 (JOB-065'in testleri dahil; kalan 2'si sandbox'ın bilinen hataları);
`test/mentions.test.ts` tekrar ayıklamayı ve sıralamayı dener. Yüklenme / boş / hata / dolu görünüm, derlenen CSS ile
**elle yazılmış statik sayfada** bakıldı (gerçek panelde değil).

**İlk arama süresi** (`searchSessions`, ana klasör kökü, 20 transcript, ana dosyalar 105 MB, 3 ayrı süreç, disk
önbelleği sıcak): 251–268 ms; sonraki aramalar 2–3 ms. Sayfada buna 300 ms bekleme eklenir.

**Review** (gerçek panel, sentetik transcript'ler): ana klasör oturumları listelendi, parçaya tıklayınca mesaja gitti, boş ve hata
durumları göründü. 99 MB / 157 oturumda bölüm 1,4 sn'de doldu.

**Denenmeyen:** canlı `claude` süreci. **Açık küçükler:** arama hatasından sonra kendiliğinden yeniden denemez;
`/api/sessions` hata verirse "aranıyor" yazısı kalabilir (koddan okundu).
