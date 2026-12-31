---
title: Agent & Skill tablosunda taşan açıklamayı ve kayan satır çizgilerini düzelt
status: done
created: 2026-12-31
qa: passed
---

Karar: [[MD-051]]. Görüntü: ![Agent & Skill](/docs/assets/mtg-013-koyu-agentlar.png)

**Olan:** Agent & Skill sayfasında uzun açıklamanın 4. satırı alttan sızıyor, sütunların satır çizgileri kayıyor. Muhtemel neden (koddan, denenmedi): `.agent-description` (`web/src/styles/catalog.css:8`) `<td>` üstünde `display: -webkit-box` kullanıyor.

**Kabul**
- [x] Açıklama en çok 3 satır, sızma yok.
- [x] Satır çizgileri bütün sütunlarda hizalı.
- [x] `PROJECT` rozeti yok; yalnız `USER` işaretli.
- [x] Tablo çerçeve içinde çerçeve değil.

**Doğrulama:** açık ve koyu tema, 1440 ve 390px.

**Sonuç:** clamp `<td>`'den içteki `<div>`'e taşındı; `panel-section` çerçevesi yerine çerçevesiz `.table-section`; yalnız `USER` rozeti. Değişiklik `of/JOB-186` worktree'sinde, commit edilmedi.
- typecheck ve build geçti. Testler 1496/1500: 4 test sandbox'ta zaman aşımı / `EMFILE` ile düştü (`card-work`, `cards-api`, `merge`, `visual-editor`); değişiklik yalnız web arayüzünde.
- Görüntüyle denendi (açık/koyu, 1440/390px): 3 satır, sızma yok, çizgiler hizalı, sayfa yatay taşmıyor. 390px'te tablo kendi kutusunda yatay kayar (`.table-scroll`).

- panel: todo → doing · kanban · 2026-12-31 13:31

QA: geçti

- Geçici projede gerçek panel (sahte `HOME`), açık/koyu × 1440/390px: açıklama en çok 3 satır (boş, kısa, uzun, boşluksuz 400 karakter); her satırda hücreler `table-cell` ve alt çizgiler hizalı; yalnız `USER` rozeti; `.table-section` çerçevesiz; sayfa yatay taşmıyor.
- typecheck ve web build geçti. Test 1499/1500; düşen tek test `cards-api` file events (sandbox `EMFILE`).
- Otomatik test eklenmedi: hata CSS yerleşimi, vitest yerleşim ölçemez.
- Not (engel değil): boşluksuz çok uzun tek kelime 640px'te `…` olmadan kırpılır; tam metin `title`'da.

- panel: review → done · work.merge · 2026-12-31 19:37
