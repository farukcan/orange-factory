---
title: Agent'lar worktree'de paneli kendileri nasıl denesin?
status: decided
created: 2026-12-22
priority: high
session: e07544a5-c83a-4ebb-b059-5af63780706a
options:
  - title: "Bu projede yerel portu aç: `.claude/settings.json`'a `allowLocalBinding: true`"
    pros: ["Bir satır ayar; yalnız bu projeyi etkiler", "`port.test.ts` sandbox'ta da çalışabilir", "Sandbox'ın kalanı (dosya yazma, dış ağ) aynı kalır"]
    cons: ["Agent büyük olasılıkla çalışan gerçek panele de istek atabilir; panelde şifre yok", "Koruma bu noktada yalnız agent'ın kurala uymasına dayanır"]
  - title: "Portu aç ve paneli koru: tarayıcı dışı yazma istekleri panelin ürettiği bir anahtarı istesin"
    pros: ["Agent kendi deneme panelini açar ama gerçek panele yazdıramaz"]
    cons: ["Orta boy iş: guard, hook'lar ve izin köprüsü değişir", "Anahtarın agent'tan saklanması da gerekir (sandbox'ta okuma yasağı)"]
  - title: "Deneme panelini gerçek panel açsın: worktree'nin build'ini sandbox dışında çalıştıran bir \"Dene\" adımı"
    pros: ["Oturumun sandbox'ı hiç gevşemez", "İnsan da inceleme ekranından aynı düğmeyle dener"]
    cons: ["Agent'ın yazdığı kod sandbox dışında çalışır", "En büyük iş: süreç yönetimi, port, kapatma"]
recommended: 1
decision: "Bu projede yerel portu aç: `.claude/settings.json`'a `allowLocalBinding: true`"
decided_at: 2026-12-21T21:39:00.300Z
---

**Bağlam:** insan karar verdi: agent'lar kendileri deneyebilmeli ve test edebilmeli. Açık olan, nasıl. M11'de ([[PLAN-015]]) dört agent da
çalışan panel açamadı (`listen EPERM`); [[JOB-066]]'daki 7 adım insana kaldı. Neden: `server/hooks/worktree-settings.ts` sandbox'ı
açıyor, yerel port izni vermiyor.

**Neden 1 öneriliyor:** `docs/spec.md` §4'e göre sandbox kazayı önler, güvenlik sınırı değildir. Bir agent'ın gerçek panele istek
atması kaza değil, bilerek yapılan bir şeydir.

**Hangi seçenek olursa olsun gereken:** panelin durum klasörü (`~/.orange-factory`, `server/work/paths.ts` `STATE_HOME`) deneme
için değiştirilebilmeli. Yoksa deneme paneli kaydını yazamaz, yazabilirse de gerçek panellerin listesine karışır.

**Denenmedi:** `allowLocalBinding`'in `localhost`'a bağlanmayı da açtığı ve `cards-api` file events testindeki `EMFILE` hatasını
çözüp çözmediği (büyük olasılıkla ayrı bir sorun). Uygulamanın ilk adımı bu ikisini ölçmek.

**Bekleyen:** uygulama JOB'u. O zamana kadar panelde elle deneme insanda.
