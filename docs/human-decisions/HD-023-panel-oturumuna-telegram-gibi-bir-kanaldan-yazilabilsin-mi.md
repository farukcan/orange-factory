---
title: Panel oturumuna Telegram gibi bir kanaldan yazılabilsin mi?
status: decided
created: 2026-12-27
priority: normal
session: 56204162-6762-4a67-b575-6049d68151e4
options:
  - title: "Evet, Claude Code'un kendi kanalıyla: oturum başlatırken isteğe bağlı seçilir, önce kısa bir deneme"
    pros: ["Panele bot kodu ve token yönetimi girmez, panel dışarıya kendisi istek atmaz", "Eşleştirme ve izinli liste hazır geliyor"]
    cons: ["WhatsApp yok", "Research preview: değişebilir ya da panel oturumunda çalışmayabilir", "Oturum içeriği Telegram gibi bir üçüncü tarafa gider"]
  - title: "Evet, kendi köprümüzü yazalım"
    pros: ["Panelin özelliklerine (kart, karar, merge) göre biçimlenir", "WhatsApp da eklenebilir"]
    cons: ["Güvenliği ve bakımı bize kalır", "Dışarıya istek atmama ilkesi bozulur", "En pahalı seçenek"]
  - title: "Şimdilik hayır"
    pros: ["Yerel ve kapalı kalır, ek iş yok"]
    cons: ["Bilgisayar başında değilken panelden oturuma yazamazsın"]
recommended: 1
meeting: MTG-011
decision: Evet, kendi köprümüzü yazalım
note: bunun için openclaw ve hermes gibi benzer kanal sistemi destekleyin kullandığı bir framework varsa kullanılabilir. yoksa onların kanal sistemi kodlarından faydalabiliriz lisans sorunu yoksa
decided_at: 2026-12-27T14:19:08.694Z
---

**Bağlam:** [[IDEA-022]] WhatsApp / Telegram desteği istiyor. Bu, ürünün "dışarıya istek atmaz" ilkesine ([[KNW-001]]) dokunur, bu yüzden toplantı karar vermedi.

**Neden önemli:** oturum içeriği üçüncü tarafa gider ve kanal hesabını ele geçiren kişi bilgisayarında agent'a iş yaptırabilir.

**Bilinenler** (Claude Code dokümanı, 2026-12-27: [channels](https://code.claude.com/docs/en/channels), [remote control](https://code.claude.com/docs/en/remote-control)):
- Claude Code'un kendi kanalları Telegram, Discord ve iMessage'ı destekliyor. Gönderen kişi eşleştirilir ve izinli listeye girer. Özellik research preview, değişebilir. Bun ister.
- **WhatsApp listede yok.** Senin için şartsa 1. seçenek yetmez, nota yaz.
- Claude mobil uygulamasından oturuma bağlanmak (Remote Control) ayrı bir özellik; amacın yalnız telefondan yazmaksa o da yetebilir.

**Denenmedi:** kanalın panelin açtığı oturumla çalışıp çalışmadığı, izin sorusunun kanaldan onaylanıp onaylanamadığı, kanal kapanınca oturuma ne olduğu. 1'i seçersen ilk iş bunları deneyen kısa bir iş olur; çalışmazsa sana geri dönülür.

**Nota yazarsan işe yarar:** amacın bildirim almak mı, oturuma yazmak mı, yoksa izin onayı ve merge de vermek mi?

**Bekleyen:** yalnız bu fikir; başka iş durmuyor.
