---
title: Chat SDK ile Telegram'ı panel oturumuna bağlamayı dene
status: blocked
created: 2026-12-27
---

Özellik: [[FEAT-015]]. Karar: [[HD-023]]. Deneme kodu `main`'e girmez; çıktı bu karttaki sonuçtur.

**Gerekli:** insanın BotFather'dan alacağı deneme bot token'ı. Token repoya, karta ya da log'a yazılmaz.

**Denenecek**
- `chat` + `@chat-adapter/telegram`, `mode: "polling"`: Telegram mesajı var olan mesaj ucuyla panel oturumuna gider, cevap Telegram'a döner.
- `allowedUserIds` boşsa **herkese** izin veriyor (README): boş listeyle başlamayı reddet, izinsiz kullanıcıyı dene.
- Varsayılan `drop` stratejisi iş sürerken gelen mesajı atıyor (README): `queue` ile art arda mesaj dene.
- Oturum izin ya da soru beklerken ne oluyor; panel, köprü ya da ağ kapanıp açılınca mesaj kayboluyor ya da iki kez gidiyor mu?
- Telegram düğmesiyle bir izin isteği onaylanıp reddedilebiliyor mu ([[HD-024]])?
- Uzun cevap ve markdown Telegram'da nasıl görünüyor?
- Eklenen paketlerin kurulu boyutu.

**Bitti:** her madde için sonuç yazılı; Chat SDK mı grammY mi önerisi var.

**Bekliyor:** [[HD-026]], uçtan uca deneme ([[JOB-179]]) geçene dek başlamaz. İptal değil; deneme geçince `todo` olur.
