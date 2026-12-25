---
title: Metin alanına bırakılan çok satırlı metnin satır sonlarını boşluğa çevir
status: done
created: 2026-12-24
plan: PLAN-016
story: STORY-007
---

[[JOB-074]] QA'inde bulundu. Küçük: kart geçerli kalır, yalnız değeri çok satırlı olur. Yapıştırma düzeltildi, sürükleyip bırakma kaldı.

**Adımlar:** kart detayı → Form → bir metin alanına başka yerden iki satırlı seçili metin (`bir⏎iki`) sürükle, bırak. Yeni kart formu aynı bileşeni kullanır.

**Olan:** alana `bir⏎iki` girer.

**Olması gereken:** `bir iki`; yapıştırmayla aynı kural (`oneLine`). Alandaki mevcut satır sonları değişmez.

**Yer:** `web/src/cards/FieldInput.tsx`, metin kolu.

**Doğrulama:** metin bırakılan yere girer, geri alma çalışır; alanın kendi içinde sürüklenen metin kopyalanmaz, taşınır.

## Sonuç

Başka yerden bırakılan metindeki satır sonları boşluğa döner (`web/src/cards/one-line.ts`, `dropOneLine`). `oneLine` ve `pasteOneLine`
değişmeden aynı dosyaya taşındı: `FieldInput.tsx` 100 satırı geçecekti.

- Gerçek component headless Chromium'da gerçek sürüklemeyle denendi: `bir⏎iki` → `bir iki`, bırakılan yere girer; alandaki mevcut satır sonu kalır; geri alma ve yineleme çalışır.
- Alanın kendi içinde sürüklenen metin taşınır, Alt ile kopyalanır; satır sonu olduğu gibi kalır.
- Bir alandan ötekine sürüklenen metin kaynaktan silinir, hedefe tek satır girer.
- Typecheck ve build temiz. Testlerde yalnız `test/cards-api.test.ts`'in dosya izleme testi düşüyor: agent sandbox'ı (EMFILE).
- Denenmedi: Firefox ve Safari; panelin tamamı (yalnız component denendi).

- panel: todo → doing · work.start · 2026-12-24 20:24

## QA

QA: geçti (2026-12-24)

Gerçek panel (bu branch'in build'i, geçici proje), headless Chromium 156, fareyle gerçek sürükleme:

- Dışarıdan `bir⏎iki` → `bir iki`: alanın sonuna, ortasına ve yeni kart formuna. İmleç bırakılan metnin sonunda; geri alma ve yineleme çalışır; Kaydet dosyaya tek satır yazar.
- Çok satırlı alana bırakınca mevcut satır sonu kalır.
- Alanın içinde sürüklenen metin taşınır, satır sonu durur. Ardından dışarıdan bırakılan yine tek satır olur; Escape ile iptal edilen sürüklemeden sonra da.
- Alandan alana: kaynaktan silinir, hedefe tek satır girer; geri alma ikisini de eski haline getirir.
- Tek satırlı metin olduğu gibi, 3001 satırlık metin tek satır girer.
- Typecheck ve build temiz; testler 806/807. Düşen: dosya izleme testi (`test/cards-api.test.ts`, sandbox'ta EMFILE), bu işle ilgisiz. Eklenen birim testleri yeterli, yenisi yazılmadı.

Denenmedi: Firefox ve Safari (sandbox'ta açılmıyor); Dosyalar'ın özellik satırları (aynı bileşen).

Kapsam dışı bulgu: [[JOB-112]].

- panel: review → done · work.merge · 2026-12-24 21:24
