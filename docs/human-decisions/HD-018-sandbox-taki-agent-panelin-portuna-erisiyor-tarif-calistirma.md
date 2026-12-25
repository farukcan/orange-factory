---
title: "Sandbox'taki agent panelin portuna erişiyor: tarif çalıştırma nasıl yayına çıksın?"
status: decided
created: 2026-12-25
priority: high
session: 25ebc1c4-d4f0-49b6-a858-1b2f86e05467
options:
  - title: "Riski kabul et: tarif çalıştırma ek koruma olmadan yayına çıksın"
    pros: ["Ek iş yok, JOB-102 olduğu gibi ilerler", "HD-011'de kabul edilen riskle aynı çizgi: sandbox kazayı önler, güvenlik sınırı değildir", "Panelin portunda oturum başlatma ucu zaten var; tarif çalıştırma tek yeni yol değil"]
    cons: ["Yerel port izni açık projede agent, `POST` ile tarifi sandbox dışında, insan onayı olmadan çalıştırabilir", "Koruma yalnız agent'ın kurala uymasına dayanır"]
  - title: "Önce paneli koru: tarayıcı dışı yazma istekleri panelin ürettiği bir anahtarı istesin"
    pros: ["Yalnız tarifleri değil, oturum başlatma ve dosya yazmayı da kapatır", "Yerel port izni açık kalır, agent'lar deneme paneli açmaya devam eder"]
    cons: ["Orta boy iş: guard, hook'lar ve izin köprüsü değişir; JOB-102'nin yayını bunu bekler", "Anahtar agent'tan saklanmalı: sandbox'ta okuma yasağı gerekir, sayfadan da alınamamalı"]
  - title: "Yerel port iznini kapat (HD-011 ve HD-013'ü geri al)"
    pros: ["Kod yazmadan bu yolu kapatması beklenir"]
    cons: ["Agent'lar worktree'de paneli deneyemez, `port.test.ts` yine kırılır", "Yalnız bu projeyi korur; izni açan başka projede risk sürer", "Kapalı durum canlı oturumda denenmedi"]
recommended: 1
decision: "Riski kabul et: tarif çalıştırma ek koruma olmadan yayına çıksın"
decided_at: 2026-12-24T22:01:24.043Z
---

**Bağlam:** [[JOB-101]] ölçtü: worktree oturumunun sandbox'ındaki bir agent, `allowLocalBinding: true` iken çalışan gerçek
panele istek atabiliyor (`GET /api/project` → 200). İzin bu projede açık ([[HD-011]], [[HD-013]]). Ayrıntı: [[SPEC-006]] "Güvenlik".

**Neden önemli:** [[JOB-102]] ile panel justfile tariflerini insanın kullanıcısıyla, sandbox olmadan çalıştıracak. Origin'siz yerel
istemci `requestGuard`'dan geçtiği için aynı yol agent'a da açık olur. Agent justfile'ı worktree'sinde değiştirse de çalışan,
ana klasördeki justfile'dır; yani yalnız merge edilmiş tarifler çalışır.

**Neden 1 öneriliyor:** `POST /api/sessions` bugün de aynı guard'ın arkasında; yalnız tarifleri korumak kapıyı kapatmaz. Bu
kapı rahatsız ediyorsa doğru cevap 2'dir, çünkü hepsini birden kapatır.

**Denenmedi:** gerçek panele yazma isteği (yalnız `GET` atıldı; yazmanın geçeceği `server/http.ts`'ten okundu).

**Bekleyen:** [[JOB-102]]'nin yayını. Kodu yazılabilir.
