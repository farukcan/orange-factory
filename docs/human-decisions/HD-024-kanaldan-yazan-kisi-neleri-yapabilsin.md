---
title: Kanaldan yazan kişi neleri yapabilsin?
status: decided
created: 2026-12-27
priority: normal
session: 56204162-6762-4a67-b575-6049d68151e4
meeting: MTG-011
options:
  - title: "Yazma ve bildirim: oturuma mesaj gider, cevap ve bekleyen sorular gelir; izin onayı ve merge yalnız panelde"
    pros: ["Kanal hesabı ele geçirilirse araç izni ve merge verilemez", "En küçük ilk sürüm, sonra genişletilebilir"]
    cons: ["Agent izin isterse panele dönene kadar bekler", "Ele geçiren kişi yine de agent'a iş yazabilir"]
  - title: "Yukarıdakiler ve izin onayı, insan kararları; merge yalnız panelde"
    pros: ["Oturum sen dışarıdayken takılmaz"]
    cons: ["Kanal hesabını ele geçiren, bilgisayarında komut çalıştırılmasını onaylayabilir"]
  - title: "Hepsi: iş başlatma, izin, karar ve merge"
    pros: ["Panelin çoğu işi telefondan yapılır", "Fikirdeki isteğe en yakın"]
    cons: ["En geniş güvenlik yüzeyi", "En çok iş", "Diff'i telefonda incelemeden merge riski"]
recommended: 1
decision: "Hepsi: iş başlatma, izin, karar ve merge"
decided_at: 2026-12-27T14:48:15.962Z
---

**Bağlam:** [[HD-023]]'te kendi köprümüzü seçtin; özellik [[FEAT-015]]. [[IDEA-022]] "Orange Factory'nin özelliklerini kullanabilmeli" diyor, hangileri olduğu yazmıyor.

**Neden önemli:** panelde şifre yok, sınır bilgisayarın kendisi. Kanal bu sınırı dışarı açar; yetki ne kadar genişse, kanal hesabının ele geçirilmesi o kadar pahalı. Her seçenekte yalnız izinli kullanıcı yazabilir ve özellik kapalı gelir.

**Bekleyen:** [[JOB-176]]. Deneme ([[JOB-175]]) beklemez.
