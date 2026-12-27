---
title: JOB-155'in iki QA hatasını düzelt, kaldı iken merge edilen kartları denetle
status: todo
created: 2026-12-27
plan: PLAN-021
---

Toplantı: [[MTG-011]].

[[JOB-155]] QA'da kaldı ama merge edildi; iki hatası `main`'de duruyor (koddan doğrulandı).

**Yapılacak**
- `web/src/shortcuts/Shortcuts.tsx`: `/`, ilk **görünen** arama kutusuna odaklansın. Bugün Dosyalar'da "İçerikte" modunda gizli kutuyu seçiyor.
- `web/src/shortcuts/single-key.ts`: görsel editörün araç çubuğunda tek tuşlu kısayol çalışmasın ([[JOB-155]] QA notu).
- [[JOB-100]], [[JOB-106]] ve [[JOB-139]] da "kaldı" iken merge edildi. QA notlarındaki sorunlar `main`'de sürüyor mu bak. Küçükse burada düzelt, büyükse ayrı JOB aç; sonucu bu karta yaz.

**Doğrulama:** [[JOB-155]] ve öteki kartlardaki QA adımları yeniden denenir; `test/single-key.test.ts` genişler; typecheck ve testler.
