---
title: Sürükleyince agent onaysız başlasın mı?
status: decided
created: 2026-12-24
priority: low
session: 1180dca9-4eb7-4629-9ded-5dc8cc599c89
meeting: MTG-007
options:
  - title: "Hayır, Başlat dialog'u yeter (HD-007 aynen kalır)"
    pros: ["Yanlış sütuna bırakmak para harcatan oturum açmaz", "Hesap, model ve izin modu başlamadan önce görünür", "Ek iş yok"]
    cons: ["Her başlatmada bir tık daha"]
  - title: "Evet, 'otomatik' işaretli aşamaya sürüklemek onaysız başlatsın"
    pros: ["Kartı taşımak tek başına yeter, en akıcısı"]
    cons: ["Yanlış bırakma hemen harcama yapar", "Hesap, model ve izin modunun nereden geleceği ayrıca tasarlanmalı", "HD-007'nin kararını değiştirir"]
recommended: 1
decision: otomatik işaretleri taşıma işlemleri de bir modal açılır. bu modaldan otomatik çalıştırma bilgileri gösterilir. TAŞI VE ÇALIŞTIR, SADECE TAŞI, İPTAL gibi seçenekler olur. otomatik seçeneği yoksa bu modal açılmadan taşıma yapılır eskisi gibi.
decided_at: 2026-12-23T22:55:55.294Z
---

**Bağlam:** [[IDEA-009]]'da `doing`'e taşıdığın kartta "otomatik" seçili olmasına rağmen developer oturumunun açılmadığını yazdın. Koddaki neden:

- [[HD-007]]'de sürüklemenin agent başlatmamasını seçmiştin.
- Bu projede "otomatik" yalnız `review` aşamasında açık (`docs/jobs/index.yaml`), `doing`'de değil. (Başka bir projeden söz ediyorsan orası kontrol edilmedi.)
- Akış sayfasındaki açıklama yanıltıcı: "kart oraya gelince agent'ı kendiliğinden başlar" diyor. [[JOB-098]] bunu düzeltecek.

**Toplantının kararı:** kartı `doing`'e bırakınca Başlat dialog'u agent'ı seçili açılacak, tek tıkla başlayacak ([[MD-028]]).

**Neden sana soruluyor:** yeni isteğin eski kararınla çelişiyor. Ekip bu soruyu sorup sormamakta 2-2 kaldı.

**Bekleyen:** hiçbir iş. Dialog her iki cevapta da yapılır.
