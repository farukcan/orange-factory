---
title: İnceleme görünümü, Geri al ve otomatik tetikleyici M9 dışında
status: active
created: 2026-12-16
meeting: MTG-002
---

**Karar:** Şunlar M9'a girmeyecek:

- **Kart inceleme görünümü** (kriterler + değişen dosyalar + Kabul / Geri gönder): insan [[HD-003]] ile inceleme aşamasını istedi; worktree işinin parçası olarak [[SPEC-003]]'te tasarlanıyor.
- **"Geri al" butonu:** yapılmayacak.
- **Otomatik tetikleyici / autopilot** (kart durumu ya da karar değişince oturumun kendiliğinden başlaması).
- **Ayrı "Bekleyenler" kuyruğu:** Overview zaten permission'ları, insan kararlarını ve panel oturumlarının sorularını yerinde cevaplatıyor.

**Gerekçe:** Kabul ve geri gönderme bugün durum değiştirme ve oturuma mesajla yapılabiliyor. Claude Code'un kendi checkpoint/rewind'ı var; "Geri al" Bash değişikliklerini de göremezdi. Autopilot'ta harcama ve izin riski var, ihtiyaca dair kanıt yok.

**İtirazlar:** architect inceleme görünümünü M9'da istiyordu, son turda vazgeçti. designer "Geri al"ı ve kuyruğu geri çekti.

**Etkilediği işler:** [[MD-004]] kapsamı. "Biten oturum" satırı ise M9'a girdi: [[HD-004]].
