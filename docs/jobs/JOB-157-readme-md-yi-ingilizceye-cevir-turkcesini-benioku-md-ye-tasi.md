---
title: README.md'yi İngilizceye çevir, Türkçesini BENIOKU.md'ye taşı
status: doing
created: 2026-12-27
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
- [ ] `README.md` baştan sona İngilizce, `BENIOKU.md` dil linki dışında eski README ile aynı.
- [ ] İki dosyada başlık sayısı ve sırası aynı.
- [ ] İki dosyadaki göreli linkler ve `#` çapaları çalışır.

**Doğrulama:** `git diff --no-index` ile eski README ve `BENIOKU.md` karşılaştırması; linklerin tek tek denetimi; typecheck ve testler; `node bin/orange-factory.js validate docs`.

**Öncelik:** MVP şartı ([[HD-025]]); [[JOB-181]]'den önce yayınlanmalı.

- panel: todo → doing · kanban · 2026-12-31 13:29
