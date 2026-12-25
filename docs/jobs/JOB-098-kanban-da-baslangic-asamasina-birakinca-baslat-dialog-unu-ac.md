---
title: "Kanban'da otomatik aşamaya taşırken Taşı ve çalıştır modalını aç"
status: done
created: 2026-12-24
plan: PLAN-017
story: STORY-011
---

Kurallar: [[HD-014]], tablo ve ölçütler [[STORY-011]].

## Yapılacaklar

1. `Kanban.tsx`: bırakma ve Alt+← / → aynı yerden geçsin. Kanban'ın alanı `work.field` ise ve hedef sütun `work.auto`'daysa taşımak yerine modal açılsın; değilse bugünkü `useKanbanMove`. Sınıf (`cls`) prop olarak gerekir. Statü adı koda girmez ([[MD-015]]).
2. Modal, `StartWorkDialog`'un alanlarını kullanır (yer, agent, hesap, model, izin modu, mesaj). Agent ve `by_agent` cümlesi hedef aşamadan gelir. Düğmeler: "Taşı ve çalıştır", "Sadece taşı", "İptal". "Kartı taşı" kutusu burada görünmez.
3. Hedef her zaman `work.start` geçişi değildir (ör. `review`). Bugün `startWork` (`server/work/start.ts`) kartı yalnız `work.start` ile taşıyor; istenen hedef aşamayı da alabilmeli. Kart yine oturum açıldıktan sonra, `beginChain`'den önce taşınır; böylece başarısız başlatma kartı taşımaz ve zincir doğru aşamadan başlar.
4. Kartın açık worktree'si varsa oturum onda açılır. Orada çalışan bir oturum varsa "Taşı ve çalıştır" kapalı olur ve nedeni yazar.
5. İptal ve Esc: hiçbir yazma yok, odak karta döner.
6. `flow.tr.ts` ve `flow.en.ts`: `flowIntro`'nun "otomatik" cümlesi. Doğrusu: panelin karttan başlattığı worktree oturumunun turu hatasız bitip kart o aşamaya geçince agent kendiliğinden başlar; kartı kanban'da elle taşıyınca panel sorar.
7. TR / EN metinler, `docs/spec.md`.

**Doğrulama:** modal koşuluna test (`auto` aşama, `auto` olmayan aşama, `work` haritası olmayan sınıf, başka alana göre kanban); `startWork`'e test: `work.start` dışındaki hedef, başarısız başlatmada kart yerinde. [[STORY-011]] ölçütleri tarayıcıda, fareyle ve yalnız klavyeyle.

**Not:** bu projede `auto: [review]`. `doing`'e sürükleyince modalın çıkması için Akış sayfasında `doing` da "otomatik" işaretlenmeli; bu insanın ayarı, iş onu değiştirmez.

## Sonuç (2026-12-25)

- Yapıldı: 7 maddenin hepsi. Ayrıntı kararı: [[AD-017]].
- Test: `test/start-work.test.ts` (`work.start` dışı hedef, başarısız başlatma, boştaki oturum, zincir) ve `test/kanban.test.ts` (modal koşulu).
- Sayfa jsdom'da gerçek panel ve sahte `claude` ile sürüldü: üç düğme, Esc, Alt+→, hata, çalışan oturum, odak.
- **Kalan (insan):** gerçek tarayıcıda fareyle ve klavyeyle deneme. Agent'ın sandbox'ı headless Chromium'u açamıyor.

- panel: todo → doing · work.start · 2026-12-24 21:27

## QA (2026-12-25)

**QA: geçti**

Gerçek panel, sahte `claude` ve headless Chromium ile denendi (sandbox'ta `--single-process` ile açılıyor). "Kalan (insan)" maddesindeki fare ve klavye denemesi böylece yapıldı.

| Ölçüt | Sonuç |
|---|---|
| `auto` aşamaya taşıyınca modal (fare, Alt+→) | geçti |
| Modalda yer, agent (`qa`), hesap, model, izin modu, mesaj | geçti |
| Üç düğme; başlatma hatasında kart yerinde, hata modalda | geçti |
| `auto` olmayan aşama, başka alana göre kanban, `work`'süz sınıf: modalsız | geçti |
| İptal ve Esc: dosya aynı, odak kartta | geçti |
| Akış metni | geçti (TR tarayıcıda, EN yalnız diff'te okundu) |

- **Kenar durumlar geçti:** çift Enter (tek oturum), çalışan oturum (düğme kapalı, neden yazılı), ana klasör, statüsü olmayan kart, hatadan sonra yeniden deneme, panel kapalıyken iki düğme.
- **Regression:** kart sayfasındaki Başlat hâlâ `work.start` ile taşıyor ve oturuma gidiyor. `test/start-work.test.ts`'e testi eklendi (kutu kapalı hali de).
- **Test paketi:** tek düşen test `cards-api.test.ts` > file events. Sandbox'ta dosya izleyici `EMFILE` veriyor; bu iş o koda dokunmuyor.

Engellemeyen notlar:

1. **Modal açıkken değişen statü eziliyor.** Adımlar: `doing` kartı `review`'a bırak, modal açıkken dosyada statüyü `done` yap, "Taşı ve çalıştır"a bas. Olan: kart `done → review` taşınır, uyarı çıkmaz, başlık hâlâ `doing → review` der. [[AD-017]]'ye göre ezilmemeli; koruma yalnız düğmeye basıldıktan sonrasını kapsıyor. Hikâyenin ölçütü değil.
2. İptal düğmesinde "İptal" değil, panelin ortak etiketi "Vazgeç" yazıyor.
3. Modal başlığı büyük harfe çevrilince statüler "DOİNG → REVİEW" görünüyor (Türkçe `text-transform`). Aynı sorun sidebar'da da var ("PRİ").

- panel: review → done · work.merge · 2026-12-25 01:05
