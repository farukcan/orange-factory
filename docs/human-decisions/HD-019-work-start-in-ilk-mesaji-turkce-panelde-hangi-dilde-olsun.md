---
title: work start'ın ilk mesajı Türkçe panelde hangi dilde olsun?
status: decided
created: 2026-12-25
priority: low
session: 11710467-29bb-4542-9f58-8688e85ef4fc
options:
  - title: "İngilizce kalsın, story'ye istisna yazılsın"
    pros: ["Kod değişmez", "Otomatik akışın bugün gönderdiği mesajla aynıdır"]
    cons: ["Türkçe panelde dialog'un mesajıyla dili farklı kalır"]
  - title: "Dialog'daki gibi panelin dilinde olsun"
    pros: ["STORY-014'ün ölçütü olduğu gibi karşılanır"]
    cons: ["Yeni bir iş: panelin dil seçimi ve mesaj metinleri web tarafında, sunucunun da bilmesi gerekir"]
recommended: 1
decision: Dialog'daki gibi panelin dilinde olsun
decided_at: 2026-12-25T11:26:13.790Z
---

**Bağlam:** [[STORY-014]], `work start`'ın ilk mesajının Başlat dialog'undakiyle aynı olmasını istiyor. [[JOB-116]] ise sunucudaki hazır metnin kullanılmasını istedi; o metin yalnız İngilizce.

- Dialog, Türkçe panelde: "JOB-116 kartındaki işi yap: …"
- Komut, her zaman: "Do the work on card JOB-116: …"

**Neden önemli:** iki mesaj da aynı işi ister, yalnız dili farklıdır. Ama ölçüt bugünkü hâliyle tam karşılanmıyor.

**Bekleyen:** yalnız [[STORY-014]]'ün bu ölçütü. [[JOB-116]] beklemez.
