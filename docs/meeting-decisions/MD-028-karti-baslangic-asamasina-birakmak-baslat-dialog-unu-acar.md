---
title: Kartı başlangıç aşamasına bırakmak Başlat dialog'unu açar
status: superseded
created: 2026-12-24
meeting: MTG-007
---

> **Geçersiz (2026-12-24):** insan [[HD-014]]'te koşulu değiştirdi: modal başlangıç aşamasında değil, "otomatik" işaretli aşamaya taşırken açılır. Güncel kurallar [[STORY-011]] ve [[JOB-098]]'de.

**Karar:** Kanban'da kart, sınıfın `work.start` geçişinin hedefine taşınınca (bu projede `todo → doing`) Başlat dialog'u aşamanın agent'ı seçili açılır. Oturumu yine insanın tıklaması başlatır, bu yüzden [[HD-007]] ("sürükleme başlatmaz") bozulmaz.

| Düğme | Ne olur |
|---|---|
| Başlat | Oturum açılır, kartı bugünkü gibi `startWork` taşır |
| Yalnız taşı | Kart taşınır, oturum açılmaz (bugünkü sürükleme) |
| Vazgeç / Esc | Hiçbir şey değişmez, kart yerinde kalır, odak karta döner |

- Alt+← / → ile taşıma da aynı davranır.
- Dialog yalnız hedef aşamanın agent'ı varsa ve kartın açık worktree'si yoksa çıkar; diğer bütün taşımalar bugünkü gibidir.
- Akış sayfasındaki "otomatik" açıklaması düzeltilir. Bugün "kart oraya gelince agent'ı kendiliğinden başlar" diyor (`web/src/i18n/flow.tr.ts`, `flow.en.ts`); doğrusu: panelin karttan başlattığı worktree oturumunun turu hatasız bitip kart o aşamaya geçince başlar, sürükleme başlatmaz.

**Gerekçe:** Kart önce taşınırsa `work.start` artık eşleşmez ve vazgeçen insan yarım durumda kalır. `review`'a taşımada yol zaten İncele ve Geri gönder.

**İtirazlar:** product-manager vazgeçince kartın yeni sütunda kalmasını ve dialog'un agent'lı her aşamada açılmasını önermişti, ikisinden de vazgeçti. Onaysız başlatmanın insana yeniden sorulması 2-2 kaldı; şüphede üst tür seçildiği için [[HD-014]] açıldı.

**Etkilediği işler:** [[JOB-098]], [[STORY-011]].
