---
title: M10 nasıl yayınlansın? (pin'li CLI uyumsuzluğu ve push)
status: decided
created: 2026-12-21
priority: high
session: 8388407b-a82f-437e-9d1d-7d9e14c1aaa4
meeting: MTG-005
options:
  - title: "Önce uyumluluk ve elle test, sonra push: bilinmeyen index.yaml anahtarı hata yerine uyarı olsun; JOB-060 madde 3 elle denensin; commit, `pull --rebase`, push; CI yayınlasın; pin'i güncelle"
    pros: ["Eski pin'li CLI yeni `badge` anahtarını görünce `card new`'u düşürmez", "Yayın sırası bozulmaz (uzakta release commit'i olabilir)", "Sorunu ilk yaşayan sen olmazsın"]
    cons: ["Yayın birkaç iş gecikir", "`.strict()` gevşer: yazım hatası hata değil uyarı olur"]
  - title: "Şemayı olduğu gibi bırak; hemen commit, rebase, push, yayın, pin'i güncelle"
    pros: ["En hızlı", "Pin güncellenince `badge`'i anlayan sürüm kullanılır"]
    cons: ["Pin güncellenene dek agent'ların `card new`'u `Unrecognized key: badge` ile düşer", "Elle denenmemiş madde yayına girer"]
  - title: "Şimdilik yayınlama; yalnız commit et, M11 ile birlikte yayınla"
    pros: ["Tek büyük, denenmiş sürüm", "Yayın riski yok"]
    cons: ["M10 kullanıcıya ulaşmaz", "Yerel ile uzak arasındaki fark büyür"]
recommended: 1
decision: "Önce uyumluluk ve elle test, sonra push: bilinmeyen index.yaml anahtarı hata yerine uyarı olsun; JOB-060 madde 3 elle denensin; commit, `pull --rebase`, push; CI yayınlasın; pin'i güncelle"
decided_at: 2026-12-20T22:51:39.401Z
---

**Bağlam:** [[MTG-005]]. Yerel `main` `origin/main`'den 7 commit önde (fetch yapılmadı; architect uzakta yerelde olmayan bir `v0.1.2` release commit'i gördü). Architect'e göre `npx orange-factory@0.1.2 validate` 15 sınıfı "broken" sayıyor (`index.yaml` şeması `.strict()`, `server/cards/classes.ts`): panel sürümsüz çalışıp `badge` yazıyor, pin'li CLI onu reddediyor. Bu repoda ayrıca `npx orange-factory@0.1.1` yerel paketle aynı ad ve sürümde olduğu için `command not found` veriyor (spec §8'de belgeli). Architect uyarı yönünü kendi kararı saydı; ama `.strict()`'i gevşetmek "hata değil uyarı" demek, onayın olsun.

**Neden önemli:** CI her push'ta npm'e yayınlar; geri alınamaz. Push dışarıya dönük bir işlemdir, yapmadım.

**Bekleyen:** [[MD-021]] paketi; `CLAUDE.md` ve `.claude/settings.json`'daki pin güncellemesi.
