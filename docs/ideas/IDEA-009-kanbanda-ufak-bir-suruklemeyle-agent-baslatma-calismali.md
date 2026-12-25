---
title: kanbanda ufak bir sürüklemeyle agent başlatma çalışmalı
status: accepted
created: 2026-12-23
---

bir işi doing yapınca maalesef developer oturumu oluşmadı "otomatik" seçili olmasına rağmen.
nasıl tetiklendiğini bilmiyorum. ancak belli biryerden sonra kullanıcı otomatik bir flow akışı yapabilmeli.

## Detay ([[MTG-007]])

**Neden başlamadı:** sürükleme yalnız kartın statüsünü yazar, agent başlatmaz; bu [[HD-007]]'de seçilmişti. Bu projede "otomatik" de yalnız `review`'da açık, `doing`'de değil. Akış sayfasının metni bunu yanlış anlatıyor.

**Karar ([[HD-014]]):** "otomatik" işaretli aşamaya taşırken modal açılır, ne çalışacağını gösterir: Taşı ve çalıştır, Sadece taşı, İptal. Aşama otomatik değilse kart eskisi gibi hemen taşınır. Akış sayfasının metni düzeltilir.

**Maliyet:** küçük. Hikâye: [[STORY-011]], iş: [[JOB-098]].
