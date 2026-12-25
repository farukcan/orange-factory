---
title: M13 sırası ve 006, 007, 010 fikirlerinin kapsamı
status: active
created: 2026-12-24
meeting: MTG-007
---

**Karar:** Kabul edilen fikirler tek planda ([[PLAN-017]], M13) şu sırayla yapılır: 011 → 006 → 007 → 009 → 012 → 010. Yeni FEAT açılmaz.

- **[[IDEA-006]] daraltıldı.** Dialog kartları değil, worktree'ye gerçekten gelmeyecek commit'siz dosyaları (kod, agent, ayar) listeler. Başlat engellenmez; commit düğmesi yok, Git sayfasına link var. Neden: worktree oturumuna kartları ana klasörden okuyup yazması zaten söyleniyor (`server/work/session-args.ts`) ve bayat kopyayı düzenlemesi engelli (`server/hooks/guard-rules.mts`); kartları listelemek boş alarm olurdu.
- **[[IDEA-007]]'den yalnız `qa.md` kuralları** yapılır. Otomatik merge ve otomatik geri gönderme ertelendi: yapılandırılmış QA sonucu yok ve [[SPEC-004]] "merge hiçbir zaman otomatik değildir" diyor. Önce yaklaşık 10 JOB'da QA'nın kararı insanınkiyle karşılaştırılmalı. Fikir `new` kalır.
- **[[IDEA-010]]:** düğme sınıf sayfasında "Yeni kart"ın yanında durur, formun içinde değil; yeni backend yok, var olan Başlat dialog'u kullanılır.
- **[[IDEA-008]]** insan kararını bekler ([[HD-015]]).

**İtirazlar:** sırada tam uzlaşma yok, herkes 011'le başlıyor. developer ve designer bu sırayı seçti; architect 009'u ikinci yapmak istedi (011 ile aynı `Kanban` değişikliği), product-manager 006'yı sona almak istedi (gerekçesi zayıfladı). İşler bağımsız olduğu için sıra ucuza değişir.

**Etkilediği işler:** [[JOB-096]], [[JOB-097]], [[JOB-100]].
