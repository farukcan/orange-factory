---
title: Agent'ın başlattığı işte otomatik zincir açılsın mı?
status: decided
created: 2026-12-26
priority: normal
session: 54a8e028-07cb-40d0-9868-2c25a40ccd7c
options:
  - title: "Zincir açılsın, ama zincirdeki hiçbir oturum başka iş başlatamasın"
    pros: ["QA kendiliğinden başlar, elle başlatma işi kalkar", "Sonsuz döngü olmaz: her aşama zincirde en çok bir kez başlar, zincirdeki oturumlar yeni kart başlatamaz"]
    cons: ["Agent'ın başlattığı her iş en az bir QA oturumu daha harcar", "Bir agent'ın art arda başlatacağı kart sayısına sınır yok"]
  - title: "Bugünkü gibi kalsın: zincir açılmasın"
    pros: ["Ek iş yok", "Harcama daha az, QA'yı ne zaman başlatacağını sen seçersin"]
    cons: ["Agent'ın başlattığı her işte QA'yı elle başlatman gerekir"]
recommended: 1
decision: Zincir açılsın, ama zincirdeki hiçbir oturum başka iş başlatamasın
decided_at: 2026-12-26T20:24:09.545Z
---

**Bağlam:** [[HD-017]]'de seçilen seçenek iki kuralı birlikte getirdi: agent'ın başlattığı oturum başka iş başlatamaz **ve** otomatik zincir açmaz. 2026-12-26'da bir agent beş işi paralel başlattı; hepsinde QA'yı insanın başlatması gerekiyor. Sen de bunun ek iş çıkardığını söyledin.

**Neden önemli:** döngüyü önleyen asıl kural birincisi. İkincisi kalkabilir, ama "agent başlattı" işareti zincirin açtığı oturuma da geçmeli. Bugün geçmiyor: geçmezse otomatik başlayan QA yeni kart başlatabilir ve döngü yolu açılır.

**1. seçenek [[HD-017]]'nin yalnız zincir kısmının yerine geçer.** Başka iş başlatma yasağı sürer. Bu yine kazaya karşı frendir, güvenlik sınırı değildir.

**Bekleyen:** [[JOB-141]].
