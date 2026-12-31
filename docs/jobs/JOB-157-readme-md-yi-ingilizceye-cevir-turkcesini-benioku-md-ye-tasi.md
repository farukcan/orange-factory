---
title: README.md'yi İngilizceye çevir, Türkçesini BENIOKU.md'ye taşı
status: done
created: 2026-12-27
qa: passed
---

**Sorun:** `README.md` yalnız Türkçe; GitHub ve npm sayfasında ilk görünen dosya bu.

**Yapılacak**
1. `git mv README.md BENIOKU.md`; Türkçe içerik aynen kalır.
2. Yeni `README.md`: `BENIOKU.md`'nin tam İngilizce çevirisi. Bölüm sırası, görsel, tablolar, kod blokları ve diyagramlar korunur; komut, dosya adı ve kart id'leri çevrilmez. Panel bölüm adları İngilizce arayüzdeki adlarla yazılır.
3. İki dosyanın başına karşılıklı dil linki: README'de "Türkçe: BENIOKU.md", BENIOKU'da "English: README.md".
4. `docs/knowledge/KNW-001-urun.md` içindeki README linkine `BENIOKU.md`'yi de ekle.
5. Dokümanlara kural: README değişince `BENIOKU.md` de aynı commit'te güncellenir.

**Kapsam dışı:** `docs/spec.md` ve kartların çevirisi. İngilizce README Türkçe `docs/spec.md`'ye link verir; linklerin yanında dil belirtilir.

**Kabul**
- [x] `README.md` baştan sona İngilizce, `BENIOKU.md` dil linki dışında eski README ile aynı.
- [x] İki dosyada başlık sayısı ve sırası aynı.
- [x] İki dosyadaki göreli linkler ve `#` çapaları çalışır.

**Doğrulama:** `git diff --no-index` ile eski README ve `BENIOKU.md` karşılaştırması; linklerin tek tek denetimi; typecheck ve testler; `node bin/orange-factory.js validate docs`.

**Öncelik:** MVP şartı ([[HD-025]]); [[JOB-181]]'den önce yayınlanmalı.

- panel: todo → doing · kanban · 2026-12-31 13:29

**Sonuç** (branch `of/JOB-157`, commit yok)
- `README.md` İngilizce; eski Türkçe metin `BENIOKU.md`'de, tek fark dil linki. Kod bloklarındaki yorum, örnek kart metni ve diyagram etiketleri de çevrildi.
- Eşitleme kuralı `CLAUDE.md`'ye (Orange Factory bloğunun dışına) ve [[KNW-001]]'e yazıldı.
- İki dosyada 10 başlık aynı sırada, 12 göreli linkin ve çapaların hepsi çalışıyor. Typecheck temiz, `validate docs` 0 hata.
- Test: 1469/1470. Kalan hata `test/cards-api.test.ts` dosya izleme testi (sandbox'ta `EMFILE`); ilk koşuda bir test daha düşmüştü, ikincide geçti.

**QA: geçti** (2026-12-31, commit'lenmemiş değişiklikler)
- Kabul 1: `git show HEAD:README.md` ile `BENIOKU.md` arasında tek fark dil linki. `README.md` İngilizce; panel adları `web/src/i18n` ile uyuyor; kod bloklarında yalnız yorum, örnek metin, yer tutucu ve diyagram etiketi değişmiş.
- Kabul 2-3: iki dosyada 10 başlık aynı sırada, 12'şer göreli link ve çapa çalışıyor.
- Madde 4-5: [[KNW-001]] ve `CLAUDE.md` güncel.
- Eklenen test: `test/readme.test.ts` (başlık düzeyleri, göreli link ve çapalar), 3/3 geçti.
- Typecheck temiz, `validate docs` 0 geçersiz kart.
- Test (yeni test hariç 1470): paralel koşuda 17 hata; düşen dosyalar sırayla koşulunca 2 hata kaldı (`cards-api` dosya izleme, `visual-editor` round trip), ikisinin çıktısında sandbox'ın `EMFILE` hatası var. Diğer 15'i yeniden koşuda geçti.
- Denenmedi: GitHub ve npm sayfasında görünüm (push gerekir).
- Merge notu: `README.md` ve `test/readme.test.ts` henüz untracked; commit'e girmeli.

- panel: review → doing · work.send_back · 2026-12-31 19:38
- panel: doing → review · work.review · 2026-12-31 19:39

**QA: geçti** (2026-12-31, `main` merge'i sonrası, `bf0f0fa`)
- `main`'den gelen tek README değişikliği (JOB-162, `.orange-factory/cli.mjs` paragrafı) iki dosyada da var; İngilizcesi Türkçesiyle uyuşuyor. `BENIOKU.md` ile `main`'deki `README.md` arasında tek fark dil linki.
- İki dosyada aynı yapı: 6 kod bloğu, 31 tablo satırı, 1 görsel, 10 liste maddesi, 14 link. `test/readme.test.ts` 3/3 geçti.
- Typecheck temiz, `validate docs` 426 kart, 0 geçersiz.
- Test: 1538/1539. Kalan hata `test/cards-api.test.ts` dosya izleme testi (sandbox'ta `EMFILE`).
- Önceki merge notu kapandı: `README.md` ve `test/readme.test.ts` commit'li.
- Denenmedi: GitHub ve npm sayfasında görünüm (push gerekir).

- panel: review → done · work.merge · 2026-12-31 19:40
