---
title: Form ve tabloda okunur alan adı ve tarih biçimi kullan
status: done
created: 2026-12-27
plan: PLAN-021
qa: passed
---

Toplantı: [[MTG-011]].

Karar: [[MD-046]]. Önce [[JOB-147]] (aynı tablo).

**Yapılacak**
- Kart formu ve tablo başlıklarında ham anahtar yerine `web/src/files/preview/keyLabel.ts`; ham anahtar `title` ipucunda kalır.
- `2026-12-26T20:24:09.545Z` gibi zamanlar panelin tarih biçimiyle görünür; düzenlenen ve kaydedilen değer değişmez.
- `schema.yaml` biçimi değişmez.

**Doğrulama:** typecheck, testler ve headless deneme (açık ve koyu tema, 1440 ve 390px, TR ve EN).

- panel: todo → doing · kanban · 2026-12-31 19:45

**Sonuç** (dal `of/JOB-172`, commit `7ee6693`)
- Tablo başlıkları ve form etiketleri okunur ad (`keyLabel`), ham anahtar ipucunda. Nesne listesinin iç anahtarları ve aynı alan bileşenini kullanan agent/skill formu ile Dosyalar özellik satırları da öyle.
- Saat dilimli zamanlar tabloda panel biçiminde (ham metin ipucunda), formda alan adının yanında; kutudaki değer değişmiyor. Süzme ham ve görünen metni bulur. Karar: [[AD-054]].
- Doğrulama: typecheck temiz; vitest 1565 geçti, 1 kaldı (`file events`, sandbox EMFILE). Headless: HD tablosu ve HD-008 formu, açık/koyu × TR/EN × 1440/390, yatay kayma yok, açınca kart "kaydedilmemiş" olmuyor. Kaydetme tıklanarak denenmedi.
- Kapsam dışı: Dosyalar'daki frontmatter önizlemesi ve kanban.

**QA** (commit `7ee6693`)
- Okunur ad + ham anahtar ipucu: tablo başlığı, kart formu, nesne listesi, yeni kart penceresi doğru.
- Zaman: tabloda panel biçimi, ham metin ipucunda; formda alan adının yanında, kutuda ham metin. Süzme ham ve görünen metinle buluyor (TR `26 Ara`).
- Kaydetme (developer denememişti): formda `title` değiştirilip kaydedildi; dosya diff'i yalnız o satır, `+03:00`'lı zaman aynen kaldı.
- `schema.yaml` değişmemiş. 1440 ve 390px'te sayfada yatay kayma yok; TR/EN, açık/koyu bakıldı (her birleşim tek tek değil).
- Typecheck temiz; vitest 1565/1566, kalan `file events` (sandbox `EMFILE`). İlk koşuda 2 test daha kaldı, ikincide geçti.
- Eklenen test (commit'siz, `test/field-input.test.ts`): kutu ham metni tutar, okunur zaman adın yanında.
- Not, engel değil: olmayan tarih kaydırılıp gösteriliyor (`2026-02-30T10:00:00Z` → `02 Mar`). `date-time` alanında doğrulama zaten reddeder; yalnız serbest metin alanında olur, ham metin görünür kalır.

QA: geçti

- panel: review → done · work.merge · 2026-12-31 22:47
