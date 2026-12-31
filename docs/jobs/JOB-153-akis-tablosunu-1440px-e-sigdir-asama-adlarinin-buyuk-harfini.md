---
title: Akış tablosunu 1440px'e sığdır, aşama adlarının büyük harfini düzelt
status: done
created: 2026-12-27
plan: PLAN-020
---

Karar: [[MD-040]]. Toplantı: [[MTG-010]].

**Yapılacak** (`flow/FlowEditor.tsx`, `styles/cards.css`)
- Tablo 1440px'e sığsın: hücre boşluğunu azalt, başlıklar kırılabilsin. `select` en uzun seçeneği göstermeye devam etsin (`cards.css:59` notu).
- Aşama adları ve İngilizce terimler Türkçe kuralla büyütülüyor: "ACTİVE", "DİSCARD". Ada `lang="en"` ver ya da yazıldığı gibi göster (kanban böyle yapıyor).

**Kabul**
- [x] 1440px'te her sınıfın tablosu yatay kaymaz. Sığmazsa nedeni ve ölçüsü buraya yazılır.
- [x] Türkçe panelde "ACTİVE" ve "DİSCARD" görünmez.

**Doğrulama:** açık ve koyu temada 1440×900 ve 390×844 önce/sonra görüntüsü (headless), TR ve EN; typecheck ve testler.

- panel: todo → doing · work.start · 2026-12-30 23:37

**Sonuç** (2026-12-30, dal `of/JOB-153`, commit yok)
- Hücre ve `select` yatay boşluğu azaltıldı. 1440px'te tablo genişliği 1310–1438px → 1144px (alan 1144px): TR ve EN'de her sınıf sığıyor. 390px'te tablo hâlâ kendi içinde kayıyor (990–1119px / 358px), sayfa taşmıyor.
- Aşama adları ve karar statüsü chip'leri yazıldığı gibi; "Discard" başlığı, düğmesi ve dialog'u `lang="en"` ([[AD-043]]). Akış dışındaki chip ve Discard düzeltmesi ikinci kabul ölçütü için eklendi.
- Kontrol: headless tarama (59 rota, TR) kart gövdesindeki düz metin dışında "ACTİVE"/"DİSCARD" bulmadı. typecheck temiz; test 1432/1433, kalan `cards-api` dosya izleme testi (sandbox, EMFILE). Post-change review temiz.
- Bakılmayan: inceleme ekranındaki Discard düğmesi ve dialog'u gözle görülmedi (sandbox'ta worktree açılamıyor). "Sonra" görüntüleri açık/koyu, 1440/390, TR/EN çekildi; üçü gözle incelendi.
- Bu işin dışında: sınıf başlığı İngilizce olan sekme ve menüler TR panelde "STORİES" görünüyor (bu repoda `templates/` sınıfları).

QA: kaldı (2026-12-30; diff `main` üstündeki commit'lenmemiş değişiklikler)

**Sorun 1 (ölçüt 2): taşıma dialog'unun başlığında "ACTİVE" hâlâ görünüyor.**
- Adımlar (kopya klonda, TR): `docs/plans/index.yaml`'a `work: {field: status, start: {planned: active}, agents: {active: developer}, auto: [active]}` ekle (Akış sayfasından da yapılabilir). Planlar kanban'ında `planned` bir kartın linkine odaklan, Alt+→.
- Olan: başlık "PLAN-016: PLANNED → ACTİVE" (`.dialog-head`, `lang="tr"`, `uppercase`).
- Olması gereken: aşama adları yazıldığı gibi ("planned → active").
- Yer: `work/MoveStartDialog.tsx` (`t.moveStartTitle`) → `components/Dialog.tsx`. Aynı yol bu repodaki İşler akışında "DOİNG → REVİEW" basıyor ([[JOB-098]] notu).

**Geçenler**
- Ölçüt 1: 1440×900'de akış tablosu olan her sınıfta `scrollWidth` = alan = 1144px (TR, EN). Kesilen `select` yok. 390px'te tablo kendi içinde kayıyor, sayfa taşmıyor.
- Akış başlıkları "DISCARD", aşama adları yazıldığı gibi; karar chip'leri "active". Açık ve koyu tema görüntüleri gözle bakıldı.
- Uç durum: 35 karakterlik aşama adında tablo 2387px olup kendi içinde kayıyor, `select` adı tam gösteriyor (kartın istediği davranış).
- typecheck temiz. Test: ilk tam koşuda 1431/1433, ikincide 1430/1433. `cards-api` dosya izleme testi sandbox'ta (EMFILE) düşüyor; `card-work` CLI ve `visual-editor` testleri yalnız tam koşuda düştü, ikisi ayrı koşulunca geçti.

**Bakılmayan:** inceleme ekranındaki Discard düğmesi ve dialog'u (worktree açılamıyor, yalnız koddan bakıldı: `lang="en"` altındaki Türkçe ek "Discard'ı tamamla" doğru büyür). "Önce" görüntüsü alınmadı. Web için DOM testi altyapısı yok, otomatik test eklenmedi.

Kapsam dışı: İngilizce sınıf başlıkları → [[JOB-184]].

- panel: review → doing · work.send_back · 2026-12-31 00:00

**QA sonrası düzeltme** (2026-12-31, dal `of/JOB-153`, commit yok)
- Sorun 1 düzeldi: `Dialog`'a `titleAsWritten` eklendi; başlık artık "PLAN-016: planned → active". QA'nın adımlarıyla denendi (TR açık/koyu, EN koyu).
- Aynı neden, aynı düzeltme: merge / discard ve push dialog başlıkları (branch adı) ile context penceresindeki oturum adı da yazıldığı gibi. Önceki `lang` prop'u kaldırıldı; "Discard" etiketi `CloseLabel`'da.
- Discard ve merge düğmesi ile dialog'u bu kez açıldı (API yanıtı taklit edilerek, gerçek worktree ile değil): "DISCARD", "DISCARD'I TAMAMLA", "MERGE'İ TAMAMLA".
- 1440px yeniden ölçüldü: `docs/` altındaki 6 sınıf, TR ve EN, 1144/1144. typecheck temiz; test 1432/1433 (yalnız `cards-api` dosya izleme, sandbox EMFILE). Post-change review temiz.
- Context penceresi açılıp bakılmadı.
- Bu işin dışında: durum satırındaki permission mode chip'i TR panelde "ACCEPT EDİTS ON" basıyor (`session/StatusLine.tsx`).

QA: geçti (2026-12-31; diff `of/JOB-153` üstündeki commit'lenmemiş değişiklikler, 10 dosya)

Kopya klonda gerçek panel ve gerçek git worktree ile bakıldı (API taklidi yok).
- Ölçüt 1: TR'de 1440×900'de `docs/` altındaki 6 akış tablosu 1144/1144 px, sayfa taşmıyor (EN de 1144). 390px'te tablo kendi içinde kayıyor (1063/343 px), sayfa taşmıyor.
- Ölçüt 2: TR panelde 49 rotada "ACTİVE"/"DİSCARD" yok. Taşıma dialog'u "PLAN-016: planned → active"; discard ve merge düğmesi ile dialog'u "DISCARD", "MERGE"; yarım kalan discard "DISCARD'I TAMAMLA". Açık ve koyu tema görüntüsü gözle bakıldı.
- typecheck temiz. Test 1432/1433: kalan `cards-api` dosya izleme testi (sandbox, EMFILE).

Bakılmayan: context penceresi, push dialog'u ve karar tabloları dialog olarak/görüntüyle ayrıca açılmadı (koddan bakıldı); "önce" görüntüsü alınmadı. CSS büyük harfini ölçecek test altyapısı yok, otomatik test eklenmedi.

Kapsam dışı: permission mode chip'i → [[JOB-185]]; sınıf sayfasında büyüyen klasör yolu [[JOB-184]]'e eklendi.

- panel: review → done · work.merge · 2026-12-31 00:14
