---
title: Agent & Skill tablosunda taşan açıklamayı ve kayan satır çizgilerini düzelt
status: todo
created: 2026-12-31
---

Karar: [[MD-051]]. Görüntü: ![Agent & Skill](/docs/assets/mtg-013-koyu-agentlar.png)

**Olan:** Agent & Skill sayfasında uzun açıklamanın 4. satırı alttan sızıyor, sütunların satır çizgileri kayıyor. Muhtemel neden (koddan, denenmedi): `.agent-description` (`web/src/styles/catalog.css:8`) `<td>` üstünde `display: -webkit-box` kullanıyor.

**Kabul**
- [ ] Açıklama en çok 3 satır, sızma yok.
- [ ] Satır çizgileri bütün sütunlarda hizalı.
- [ ] `PROJECT` rozeti yok; yalnız `USER` işaretli.
- [ ] Tablo çerçeve içinde çerçeve değil.

**Doğrulama:** açık ve koyu tema, 1440 ve 390px.
