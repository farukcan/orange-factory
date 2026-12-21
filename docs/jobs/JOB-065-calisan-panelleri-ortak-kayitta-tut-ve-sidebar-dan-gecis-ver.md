---
title: Çalışan panelleri ortak kayıtta tut ve sidebar'dan geçiş ver
status: done
created: 2026-12-22
plan: PLAN-015
---

[[PLAN-015]] madde 3. İnsanın tarifi: "orange factory proje paneli instance'larının port ve proje adlarını saklayan ortak bir
sistem olacak, bir dropdown'dan başka panel URL'sine gidilebilecek".

- **Kayıt:** `serve` dinlemeye başlayınca `~/.orange-factory/panels/<proje>-<hash>-<port>.json` yazar: ad, kök, port. Panel başına
  ayrı dosya, böylece aynı anda açılan paneller birbirini ezmez ve kilit gerekmez. Klasör ve hash kuralı `server/work/paths.ts`'te var.
- **Canlılık:** kayıt tek başına panelin çalıştığını göstermez (çökme, portu başkasının alması). Server her kaydın
  `GET /api/project`'ini kısa timeout'la sorar; dönen `root` kayıttakiyle aynıysa çalışıyordur.
- **Arayüz:** sidebar'da proje adının yerinde dropdown; seçilince o panelin URL'sine gidilir.
- **Guard engeli:** `server/http.ts` `requestGuard`, `Sec-Fetch-Site: same-site` isteği 403 ile reddeder; bir panelden diğerine
  link tam olarak budur. Yalnız üst düzey sayfa açılışına izin ver (`GET /`, `Sec-Fetch-Mode: navigate`, `Sec-Fetch-Dest: document`,
  `same-site`). API, `/files/*`, iframe ve `cross-site` reddedilmeye devam eder.

**Varsayımlar (sorulmadı):** dropdown yalnız çalışan panelleri gösterir, kapalı projeyi başlatmaz; aynı sekmede açılır.

**Doğrulama:** guard'ın yeni izni ve süren retleri testte; iki proje açıkken tarayıcıda gidip dönülmüş; öldürülen panel
listeden düşmüş; aynı portu başka proje almışsa yanlış projeye gidilmiyor.

## Sonuç

**Yapılan** (`8b29175`; review düzeltmeleri sonraki commit'te): `server/panels.ts` (kayıt + canlılık), `GET /api/panels`, `serve` dinleyince
kayıt yazar, guard'da yalnız `same-site` `GET /` sayfa açılışı izni, sidebar'da `ProjectSwitcher` (`<details>` + link),
`docs/spec.md` §1 ve §7.

**Doğrulanan** (gerçek panellerle, Chromium): kayıt yazıldı; gidip dönme, F5 ve geri tuşu; öldürülen ve donan panel listeden düştü;
guard'ın izni ve retleri `curl` ve iframe ile.

**Review'da düzeltilen:** aynı projenin iki panelinden biri kapanınca diğeri de listeden düşüyordu (kayıt artık port başına).
`localhost`'tan geçiş, `::1`'de aynı portu tutan başka uygulamayı açabiliyordu (sayfa ve link'ler artık hep `127.0.0.1`).

**Kartta yazmayan seçimler:** başka panel yoksa ad düz yazı; liste 10 sn'de bir ve açılınca tazelenir; yoklama süresi 1 sn;
ölü kayıtlar silinmez; aynı projenin iki panelinden küçük portlu olan listelenir.
