---
title: kartı agent ile oluşturmak
status: accepted
created: 2026-12-23
---

şuan kart oluşturma form-modalı var. bunun yanında ekle agent'e bizim için kart oluşturmasını isteyebilelim. bu sayfade form doldurmayız agent halleder.

## Detay ([[MTG-007]])

**Sorun:** kart açmak için formu insan dolduruyor.

**Öneri:** sınıf sayfasında "Yeni kart"ın yanında "Agent'a yazdır". İnsan isteğini yazar, normal bir oturum başlar, agent kartı `/of-card` ile açar ([[MD-030]]).

**Maliyet:** küçük, yeni backend yok. Her kart bir oturum harcar. Hikâye: [[STORY-013]], iş: [[JOB-100]].
