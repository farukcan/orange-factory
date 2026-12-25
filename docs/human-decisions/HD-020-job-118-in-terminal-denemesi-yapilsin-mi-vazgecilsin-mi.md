---
title: JOB-118'in terminal denemesi yapılsın mı, vazgeçilsin mi
status: decided
created: 2026-12-25
session: 0395a8db-ff3a-4c55-b40b-031b73c9965c
priority: normal
options:
  - title: Elle deneyeceğim
    pros: ["Varsayım gerçek terminalde doğrulanır; aynı deneme JOB-119'un terminal maddesini de kapatır."]
    cons: ["Birkaç dakikalık elle iş."]
  - title: Denemeden vazgeç
    pros: ["JOB-118 hemen ilerler."]
    cons: ["Terminal arayüzünde izin sorulup sorulmadığı doğrulanmamış kalır."]
recommended: 1
decision: Denemeden vazgeç
decided_at: 2026-12-25T18:16:52.129Z
---

[[JOB-118]] yalnız gerçek terminal denemesi yapılmadığı için `blocked`; agent sandbox'ı pty açamıyor. Headless oturumda, kurulu hook'larla kuyruktan gelen mesajda `auto` ve `manual` modda izin sorulmadı.

**Deneme:** ana klasörde `claude --permission-mode manual` aç, "Say hi" yaz; panelden o oturuma görsel ekli mesaj gönder. Beklenen: izin sormadan açar ve görselde yazanı söyler. İlk seçeneği seçersen sonucu nota yaz.
