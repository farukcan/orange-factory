---
title: JOB-155'in iki QA hatasını düzelt, kaldı iken merge edilen kartları denetle
status: done
created: 2026-12-27
plan: PLAN-021
---

Toplantı: [[MTG-011]].

[[JOB-155]] QA'da kaldı ama merge edildi; iki hatası `main`'de duruyor (koddan doğrulandı).

**Yapılacak**
- `web/src/shortcuts/Shortcuts.tsx`: `/`, ilk **görünen** arama kutusuna odaklansın. Bugün Dosyalar'da "İçerikte" modunda gizli kutuyu seçiyor.
- `web/src/shortcuts/single-key.ts`: görsel editörün araç çubuğunda tek tuşlu kısayol çalışmasın ([[JOB-155]] QA notu).
- [[JOB-100]], [[JOB-106]] ve [[JOB-139]] da "kaldı" iken merge edildi. QA notlarındaki sorunlar `main`'de sürüyor mu bak. Küçükse burada düzelt, büyükse ayrı JOB aç; sonucu bu karta yaz.

**Doğrulama:** [[JOB-155]] ve öteki kartlardaki QA adımları yeniden denenir; `test/single-key.test.ts` genişler; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-27 18:31

## Sonuç

Branch `of/JOB-163`, commit'siz (merge insanda). Dört karttaki sorunların hepsi sürüyordu ve küçüktü; ayrı JOB açılmadı.

| Kaynak | Sorun | Düzeltme |
|---|---|---|
| [[JOB-155]] | Dosyalar "İçerikte" modunda `/` çalışmıyor | İlk **görünen** arama kutusu (`searchBox`) |
| [[JOB-155]] | Görsel editör araç çubuğunda `?` listeyi açıyor | Eleme kuralına `.visual-editor` |
| [[JOB-100]] | Başlat dialog'unda imleç prompt'un başında | İmleç ve kaydırma sonda (`MessageField`; bütün Başlat dialog'ları) |
| [[JOB-106]] | "Sonuç yok" satırına basınca dil listesi açık kalıyor | Listede (arama kutusu dışında) basış odağı almıyor |
| [[JOB-139]] | Git'siz projede 4 saniyede bir 500 ve stack trace | `/api/git/status` 409 döner, log yazmaz |

**Doğrulama**
- typecheck geçti. Testlerde kalanlar sandbox kaynaklı: `fs.watch` EMFILE ve worktree CLI testinin yazma izni.
- Headless tarayıcı, geçici proje: `/` iki modda doğru kutuya gidiyor; araç çubuğunda `?` ve `/` bir şey yapmıyor; "sonuç yok" tıklaması sonrası Tab listeyi kapatıyor; fareyle seçme, tekerlek, kaydırma çubuğu ve Esc çalışıyor; "Agent'a yazdır" 1228 ve 390px'te (EN) yazılan metin "Request:" satırının sonuna gidiyor.
- Git'siz klasör: 409, terminalde log yok.
- Denenmedi: Safari, Firefox; karar bildirimi ve sürdürme dialog'ları (aynı `MessageField`); iki kod bloğu senaryosu.

## QA

QA: geçti

Dört karttaki sorunların adımları bu worktree'nin build'iyle çalışan panelde (headless, geçici projeler) yeniden denendi; hiçbiri tekrarlanmadı.

| Kaynak | Denenen | Sonuç |
|---|---|---|
| [[JOB-155]] | Dosyalar'da `/`: "İçerikte" ve "Ada göre"; kutuya yazılan `/?` | Görünen kutuya gidiyor; `/?` yazı olarak giriyor |
| [[JOB-155]] | Alt+F10 → "Bold" düğmesinde `?` ve `/` | Liste açılmıyor, odak yerinde |
| [[JOB-106]] | "Sonuç yok" satırına bas → Tab; iki kod bloğu (geliştiricinin denemediği senaryo) + Esc; tekerlek, kaydırma çubuğu, fareyle seçme | Liste kapanıyor, iki liste birden açık kalmıyor |
| [[JOB-100]] | Fikirler "Agent'a yazdır", 1228 ve 390px (EN), hemen yazma; karttan Başlat; boş yeni oturum | İmleç sonda, metin "Request:" sonrasına gidiyor |
| [[JOB-139]] | Git'siz klasör, ana sayfa ve Git sayfası | Rozet yok, 409, terminalde git logu yok; Git sayfası hatayı gösteriyor |

- typecheck geçti; testler 1412/1413, kalan `cards-api` "file events" (sandbox: `fs.watch` EMFILE).
- Test eklendi: `test/git-without.test.ts` artık route'u da sınıyor (git'siz → 409 ve log yok; başka git hatası → 500 ve log). Bu ekten sonra ilgili 3 test dosyası (18 test) ve typecheck geçti. Commit'siz.

**Not (kaldı nedeni değil):** karttan Başlat dialog'u 390px'te artık sona kaydırılmış açılıyor (12px); prompt'un ilk satırı kısmen yukarıda kalıyor.

**Denenmedi:** Safari, Firefox; gerçek Türkçe Q klavye; sürdürme ve karar bildirimi dialog'ları (aynı `MessageField`); TR dilinde Başlat dialog'u.

- panel: review → done · work.merge · 2026-12-27 19:00
