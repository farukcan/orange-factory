---
title: Panelin dili bilinmiyorken work start İngilizce yazar
status: active
created: 2026-12-25
session: 9f24cb21-b53d-4e74-ba66-71188bda8115
agent: developer
---

[[JOB-124]]'te alındı, [[HD-019]]'un uygulaması.

- **Karar:** panel tarayıcıda hiç açılmadıysa `work start`'ın ilk mesajı İngilizcedir.
- **Neden:** komutun bugüne kadarki dili ve otomatik akışın dili bu. `config.yaml`'daki `project.language` kart dilidir, panelin dili sayılmaz.
- **Dil nasıl öğrenilir:** tarayıcı, panel açılınca ve dil değişince `POST /api/language` ile bildirir. Sunucu `.orange-factory/cache/panel-language`'a yazar; panel yeniden başlayınca da bilinir.
- **Birden çok tarayıcı** farklı dildeyse son bildirilen geçerlidir.

**Geri alma:** `server/panel-language.ts`'teki `"en"` değişir; kayıtlı veriye etkisi yok.
