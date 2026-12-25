---
title: "SPEC-006 onayı: justfile komutları ilk sürümde nerede çalışsın?"
status: decided
created: 2026-12-24
priority: normal
session: 1180dca9-4eb7-4629-9ded-5dc8cc599c89
options:
  - title: "Onaylıyorum: yalnız ana klasörde çalışsın"
    pros: ["En küçük ilk sürüm; tek süreç listesi", "İki kopyanın aynı portu istemesi gibi çakışmalar olmaz"]
    cons: ["Worktree'deki işi denemek için komutu orada elle çalıştırırsın"]
  - title: "Onaylıyorum, ama worktree'lerde de çalışsın"
    pros: ["Agent'ın işini merge'den önce panelden çalıştırıp görürsün"]
    cons: ["Agent'ın değiştirdiği justfile sandbox dışında çalışır", "Port çakışması ve worktree silinirken süreç kapatma da çözülmeli"]
  - title: "Spec değişsin (notta yazıyorum)"
    pros: ["Yapım başlamadan düzeltilir"]
    cons: ["Bir tur daha sürer"]
recommended: 1
decision: "Onaylıyorum: yalnız ana klasörde çalışsın"
decided_at: 2026-12-23T22:56:29.966Z
---

**Bağlam:** [[HD-015]]'te panelin justfile komutlarını çalıştırmasını, parametrelilerin modalla parametre almasını seçtin. Tasarım [[SPEC-006]]'da. Spec onaylanmadan yapım başlamaz.

**Bakman gerekenler:** "Çalıştırma" ve "Güvenlik" bölümleri. Komutlar sandbox olmadan, senin yetkinle çalışır; parametreye yazılan değer shell'e girer.

**Bekleyen:** [[FEAT-013]]'ün yapımı (üç iş). [[PLAN-017]] beklemiyor.
