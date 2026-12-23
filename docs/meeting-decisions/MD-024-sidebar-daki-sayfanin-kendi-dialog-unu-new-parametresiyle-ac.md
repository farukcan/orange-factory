---
title: Sidebar'daki + sayfanın kendi dialog'unu new parametresiyle açar
status: active
created: 2026-12-23
meeting: MTG-006
---

**Karar:** sidebar'daki `+`, sekmenin sayfasına `?new=1` ile gider; dialog'u sayfanın kendisi açar.

| Sekme | `+` ne açar |
|---|---|
| Oturumlar | Oturum başlatma dialog'u |
| Agent & Skill | Yeni agent / skill dialog'u |
| Toplantılar | "Toplantı başlat" |
| Diğer kart sınıfları | Yeni kart formu |
| Genel bakış, Kararlar, Dosyalar, Git, Harcama, Hesaplar, Akış; şeması bozuk sınıf | `+` yok |

- `+`, sekme linkinin içinde değil kardeşi olan bir `<button>`. Kendi sabit sütununda durur, sayaçları kaydırmaz.
- Hover'da ve klavye odağında görünür; dokunmatikte (`hover: none`) hep görünür.
- Dialog kapanınca ya da kayıt oluşunca parametre geçmişe kayıt eklemeden silinir; Geri tuşu dialog'u diriltmez. Dialog açıkken sayfa yenilenirse boş olarak yeniden açılır.
- `replaceState` `hashchange` üretmez: `router.ts`'e dinleyicileri de uyaran küçük bir helper gerekir.

**Neden:** kaydedilmemiş değişiklik uyarısı reddedilirse sayfa değişmez, dialog da açılmaz. Sidebar dialog'u kendisi açsaydı dialog açık kalırdı.

**İtirazlar:** developer önce router'a dokunmamayı, product-manager Toplantılar'da "Yeni kart"ı savundu; ikisi de değiştirdi (elle açılan toplantı kartı moderatör başlatmaz). Son oy 4-0.

**Etkilediği işler:** [[STORY-006]], [[JOB-069]].
