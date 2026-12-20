---
title: M10'u doğrula, review et ve dokümanları güncelle
status: done
created: 2026-12-21
plan: PLAN-014
---

typecheck, test, build, `validate docs`; review (post-change-review); `docs/spec.md`, README ve [[SPEC-004]].

**Review (2026-12-21):** typecheck, test (186/186), build ve `validate docs` temiz; README, `docs/spec.md` ve [[SPEC-004]] "Yapım" güncel.
Kabul 1–8 testlerle ya da kodla karşılanıyor. Engelleyici yok; küçük notlar:
- [[JOB-058]]: kendiliğinden başlayan oturumun prompt'u sunucuda sabit İngilizce; dialog prompt'u arayüz dilini izliyor.
- [[JOB-058]]: `chains` haritasından biten oturumların kaydı silinmiyor (panel açık kaldıkça küçük birikim).
- [[JOB-057]]: "Kartı taşı" kapatılınca da agent ve `by_agent` cümlesi geçişin hedef aşamasından geliyor (spec: kartın duracağı aşama).
- [[JOB-056]]: yeni kartın başladığı aşama silinince `default` gider; `status` zorunlu olduğundan yeni kart, başka aşama seçilene dek geçersiz açılır.
