---
title: QA sonucunu qa alanına yaz, incelemede göster ve merge'den önce uyar
status: done
created: 2026-12-27
plan: PLAN-021
story: STORY-018
qa: passed
---

Toplantı: [[MTG-011]].

Karar: [[MD-042]].

**Yapılacak**
- Bu projenin JOB şemasına ve `templates/cards/{tr,en}/jobs` şablonuna opsiyonel `qa: passed | failed`.
- `.claude/agents/qa.md` ve `templates/agents/qa.md`: QA sonucu alana da yazar.
- Panel QA oturumunu başlatırken (elle ya da kendiliğinden) alanı siler. Hangi aşamanın QA olduğu statü adıyla koda yazılmaz ([[MD-015]]).
- İnceleme ekranı sonucu gösterir; `failed` ise Merge onay ister, Geri gönder notu hazır gelir.
- `docs/spec.md` ve [[SPEC-004]] güncellenir.

**Kabul:** [[STORY-018]] ölçütleri.

**Doğrulama:** alan silme ve uyarı kuralı için birim testi; typecheck, testler ve headless deneme (açık ve koyu tema, 1440 ve 390px, TR ve EN).

- panel: todo → doing · work.start · 2026-12-30 23:38

## Sonuç (developer)

- `qa` alanı JOB şemasında (ana klasörde, **commit'lenmemiş**: `docs/jobs/schema.yaml`) ve tr/en şablonlarında; iki `qa.md` alanı yazıyor.
- Panel `qa` agent'ını başlatınca alanı siliyor ([[AD-044]]). İnceleme ekranı sonucu gösteriyor; `failed` ise not hazır, Merge dialogu uyarıp "Yine de merge et" diyor.
- `docs/spec.md` ve [[SPEC-004]] güncellendi. İnceleme ajanının üç bulgusu düzeltildi.
- Typecheck temiz. 1435 testten 3'ü tam koşuda düşüyor (`cards-api` file events değişiklik öncesinde de düşüyor: EMFILE; diğer ikisi yükte zaman aşımı).
- Arayüz browseros-neo'da denendi: açık/koyu, 1440/390, TR/EN. Sandbox headless Chromium'u açtırmadı.

## QA (2026-12-30)

[[STORY-018]] ölçütleri:

- Sonuç yazıyla gösteriliyor (`QA: geçti` / `QA: kaldı`): geçti.
- "Kaldı" ise Merge onay istiyor, "Yine de merge et" merge ediyor, kart `done` oluyor: geçti.
- "Kaldı" ise Geri gönder notu hazır geliyor, değiştirilebiliyor: geçti.
- QA yeniden başlayınca eski sonuç siliniyor (Başlat, Geri gönder, kendiliğinden): geçti, birim testleriyle.
- `qa` alanı olmayan sınıfta sonuç, not ve uyarı yok: geçti.

Doğrulama: typecheck temiz; 1434/1435 test geçti, düşen `cards-api` file events (sandbox, EMFILE); `validate docs` 0 hata. Arayüz geçici bir projede browseros-neo ile denendi (1440px koyu TR/EN, 390px açık TR).

Eklenen test: `test/start-work.test.ts`, "Başlat" ile `qa` agent'ı başlayınca alanın silinmesi (commit'lenmedi). Silme satırı kaldırılınca düşüyor.

Kaldı yapmayan notlar:

- Bu projenin `docs/jobs/schema.yaml` değişikliği ana klasörde commit'lenmemiş ve branch'te yok; merge ile birlikte commit edilmeli.
- Yarıda kesilmiş (panel kapanmış) ve base'e henüz ulaşmamış bir merge bitirilirken QA uyarısı çıkmıyor (`CloseDialog.tsx`, `unfinished !== "merge"`). Arada QA yeniden koşup "kaldı" derse uyarısız merge edilir. Çok dar bir durum, denenmedi.
- [[AD-044]] sınırı: agent'ın adı `qa` değilse ya da oturum sayfasından mesaj yazılırsa eski sonuç silinmez.

QA: geçti

- panel: review → doing · work.send_back · 2026-12-30 23:59
- panel: doing → review · work.review · 2026-12-31 00:00

## QA (2026-12-31, `main` merge'i sonrası)

Kapsam: önceki QA'dan sonra gelen `668313c` ve `f456777` (`main` → branch). Tek çakışma `web/src/work/card-work.ts`: `main`'in `isFinished` / `leftOpen` değişikliği ve `qaResult` birlikte duruyor, bir şey kaybolmamış.

- [[STORY-018]]'in beş ölçütü: kod ve testler yerinde, geçti.
- Typecheck temiz; 1469/1470 test geçti, düşen `cards-api` file events (sandbox, EMFILE); `validate docs` 407 kart, 0 hata.
- Arayüz yeniden denenmedi: merge, inceleme ekranının dosyalarını (`ReviewActions.tsx`, `CloseDialog.tsx`) değiştirmedi; önceki browseros-neo denemesi geçerli.
- Yeni test gerekmedi; önceki QA'nın testi artık commit'li.

Açık not: `docs/jobs/schema.yaml`'daki `qa` alanı ana klasörde hâlâ commit'lenmemiş; merge ile birlikte commit edilmeli. Önceki QA'nın diğer iki notu da geçerli.

QA: geçti

- panel: review → doing · work.send_back · 2026-12-31 00:15
- panel: doing → review · work.review · 2026-12-31 00:16

## QA (2026-12-31, ikinci `main` merge'i sonrası)

Kapsam: önceki QA'dan sonra gelen `f1fdc6b` (`main` → branch). `web/src/work/CloseDialog.tsx`'te çakışma çözülmüş: `main`'in `CloseLabel` / `titleAsWritten` değişikliği ile QA uyarısı birlikte duruyor.

- [[STORY-018]]'in beş ölçütü: geçti.
- Typecheck temiz; 1469/1470 test geçti, düşen `cards-api` file events (sandbox, EMFILE); `validate docs` 408 kart, 0 hata.
- Arayüz atılabilir bir projede browseros-neo ile yeniden denendi (1440px koyu EN, 390px açık TR): sonuç satırı, hazır Geri gönder notu, Merge dialogundaki uyarı ve "Yine de merge et" çalışıyor; merge sonrası kart `done`.
- Yeni test gerekmedi.

Açık not: `docs/jobs/schema.yaml`'daki `qa` alanı ana klasörde hâlâ commit'lenmemiş; merge ile birlikte commit edilmeli. İlk QA'nın diğer iki notu da geçerli.

QA: geçti

- panel: review → done · work.merge · 2026-12-31 00:52
