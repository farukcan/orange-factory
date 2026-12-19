---
title: Kapanan terminal oturumunu hemen kapalı say
status: done
created: 2026-12-19
---

Kapatılan terminal oturumu 2 dakika "Terminalde aktif" görünüyordu: canlılık yalnız transcript'in mtime'ına bakıyordu,
Claude Code ise çıkarken de transcript'e yazıyor (`cost-state`). Bu arada yazılan mesaj kapalı oturumun kuyruğunda
takılıp kalıyordu.

- `server/claude/open-sessions.ts`: oturumu açık tutan canlı process var mı (`<hesap>/sessions/<pid>.json` + pid kontrolü).
- `livenessOf` artık ikisini birden ister: açık process ve son 2 dakikada yazım. Kapalı oturuma mesaj 409 döner,
  panel "devam ettir" düğmesini gösterir.

Doğrulama: `test/liveness.test.ts` (kapanan, öldürülen, yarım ya da bozuk okunan kayıt; açık process). Geçici projede gerçek
`claude` oturumu: çalışırken `terminal_active`, çıkıştan 3 sn sonra `inactive`, mesaj 409 ve inbox boş.
