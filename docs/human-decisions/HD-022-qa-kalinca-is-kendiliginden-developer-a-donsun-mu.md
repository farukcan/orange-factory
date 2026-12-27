---
title: QA kalınca iş kendiliğinden developer'a dönsün mü?
status: decided
created: 2026-12-27
priority: high
session: 56204162-6762-4a67-b575-6049d68151e4
options:
  - title: "Evet, en çok 1 kez: developer düzeltir, QA bir kez daha bakar, sonra sıra bende"
    pros: ["Geri gönderilen 7 işin 5'i ilk düzeltmeden sonra geçmişti", "Harcama belli: iş başına en çok 2 ek oturum"]
    cons: ["İkinci kez kalan işi yine elle geri gönderirsin", "Ek oturumlar sana sorulmadan harcanır"]
  - title: "Evet, en çok 2 kez"
    pros: ["Zor işlerde de elle geri gönderme azalır"]
    cons: ["İş başına 4 ek oturuma kadar çıkar", "Yanlış anlaşılan iş sana daha geç gelir"]
  - title: "Hayır: yalnız QA sonucu ve hazır Geri gönder notu görünsün"
    pros: ["Ek harcama yok", "Her dönüşe sen karar verirsin"]
    cons: ["QA kalınca iş sen bakana kadar bekler"]
recommended: 1
meeting: MTG-011
decision: "Evet, en çok 1 kez: developer düzeltir, QA bir kez daha bakar, sonra sıra bende"
decided_at: 2026-12-27T14:17:40.253Z
---

**Senin soruna cevap ([[IDEA-021]]):** hata değil, eksik özellik. QA turu bitince kart zaten `review`'dadır, panel "QA: kaldı"yı okumaz ve [[HD-007]]'nin "her aşama zincirde en çok bir kez" kuralı developer'ı ikinci kez başlatmaz (`server/work/auto-start.ts`). `docs/jobs/index.yaml`'daki commit'siz `auto: [review, doing]` satırının bu yüzden QA sonrasına etkisi yok; `doing` bugün yalnız kanban'da sürükleyince Başlat sorusunu açtırıyor.

**Neden sana soruluyor:** evet dersen [[HD-007]]'nin bu kuralı değişir ve insansız harcama artar. Merge her durumda sende kalır.

**Kanıt:** QA'da kalan 11 işin 7'sini elle geri gönderdin, hepsi sonunda geçti; 5'i ilk düzeltmeden sonra, 2'si ([[JOB-118]], [[JOB-127]]) ikinci kez kaldıktan sonra. 4'ü "kaldı" iken merge edildi.

**1 ve 2'de nasıl çalışır:** yeni ayar yok. Kartın sınıfında `qa` alanı varsa ve `auto` listesinde geri dönüş aşaması (`doing`) varsa dönüş açıktır; yani JOB'da senin yazdığın satır bunu açar. Hata ile biten ya da durdurulan turda dönüş olmaz. Sınır dolunca kart `review`'da seni bekler ve nedeni karta yazılır.

**Bekleyen:** yalnız [[JOB-165]]. QA sonucunu gösterme ve merge uyarısı ([[JOB-164]]) beklemez.
