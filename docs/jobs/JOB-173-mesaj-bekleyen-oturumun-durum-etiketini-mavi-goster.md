---
title: Mesaj bekleyen oturumun durum etiketini mavi göster
status: done
created: 2026-12-27
---

Menüdeki bekleyen oturum rozeti mavi, Oturumlar listesindeki "Panelde, mesaj bekliyor" etiketi ise yeşil. Yeşil "çalışıyor" demek; bekleyen oturum çalışıyor gibi görünüyor.

![Menüde mavi rozet, listede yeşil "Panelde, mesaj bekliyor"](../assets/job-173-yesil-mesaj-bekliyor.png)

**Neden:** `web/src/pages/SessionsPage.tsx:75` kapalı olmayan her oturuma `live` (yeşil) tonunu veriyor; `panel_idle` ayrılmıyor. `Chip`'in mavi tonu da yok.

**Yapılacaklar**
- `Chip`'e (`web/src/components/ui.tsx`) bekleyen oturum için `idle` tonu ekle; stili `components.css`'te menü rozetiyle (`.nav .count-idle`) aynı olsun: mavi çerçeve, `--cell` zemin ([[AD-034]] dili). `waiting` tonu izin isteğinin turuncusu, ona dokunma.
- Oturumlar listesinde `panel_idle` bu tonu kullansın.
- Aynı durum oturum sayfasının başlığında (`SessionView.tsx:58`) ve karttaki oturum satırında (`SessionLine.tsx:17`) gri; onlar da mavi olsun. Durumdan tona eşleme tek yerde dursun.

**Değişmeyecek:** çalışan (panel, terminal) yeşil, kapalı gri, izin bekleyen turuncu. `SessionLine`'da `terminal_active` bugün gri; ortak eşlemeyle yeşile döner.

**Doğrulama**
- Durum → ton eşlemesi için test: dört `liveness` değeri.
- Açık ve koyu temada Oturumlar listesi, oturum sayfası ve kart satırının ekran görüntüsü: bekleyen mavi, menü rozetiyle aynı.
- typecheck ve testler temiz.

- panel: todo → doing · kanban · 2026-12-27 17:52

## Sonuç

- Eşleme `web/src/session/liveness-tone.ts`'te; Oturumlar listesi, oturum sayfası ve kart satırı onu kullanıyor. `chip-idle` menü rozetiyle aynı stil.
- typecheck temiz; `test/liveness-tone.test.ts` geçiyor. Testler 1267/1268: `cards-api` dosya izleme testi sandbox'ta `EMFILE` ile düşüyor.
- Açık ve koyu temada ekran görüntüsü derlenmiş CSS ile kurulan statik bir sayfada alındı (çalışan panelde değil): bekleyen mavi, menü rozetiyle aynı.
- Değişiklik `of/JOB-173` worktree'sinde, commit'siz.

QA: geçti

- Diff (commit'siz) yapılacaklarla uyumlu; eşleme tek yerde, izin etiketi (`waiting`) değişmemiş.
- Çalışan panel, iki tema, Oturumlar listesi + oturum sayfası + kart satırı (oturum verisi tarayıcıda taklit edildi): `panel_idle` çerçeve, zemin ve yazı rengiyle menü rozetiyle birebir aynı; `panel_running` ve `terminal_active` yeşil, `inactive` gri.
- typecheck temiz. Testler 1267/1268: kalan `cards-api` "file events" testi sandbox'taki `EMFILE` yüzünden.
- Test eklenmedi: `test/liveness-tone.test.ts` dört değeri kapsıyor.

- panel: review → done · work.merge · 2026-12-27 18:19
