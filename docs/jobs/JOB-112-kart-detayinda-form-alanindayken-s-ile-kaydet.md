---
title: Kart detayında form alanındayken ⌘S ile kaydet
status: done
created: 2026-12-24
---

[[JOB-094]] QA'inde bulundu. O işten önce de vardı.

**Adımlar:** kart detayı → Form → başlık alanını değiştir → imleç alandayken ⌘S.

**Olan:** dosya değişmez, uyarı çıkmaz. Kaydet düğmesinde "⌘S" yazar; düğmeye tıklayınca kaydeder.

**Olması gereken:** ⌘S / Ctrl+S her form alanında kaydeder; gövdede ve Dosyalar'ın özellik satırlarında (`PropertyRows.tsx`) olduğu gibi.

**Yer:** `web/src/cards/CardForm.tsx`: kısayolu yalnız `BodyEditor` dinliyor, alanlar dinlemiyor.

**Doğrulama:** metin, sayı ve liste alanında yazıp kutudan çıkmadan ⌘S: yazılan değer dosyada; tarayıcının "sayfayı kaydet" penceresi açılmaz.

- panel: todo → doing · work.start · 2026-12-25 19:49

## Sonuç

Commit'lenmedi, Merge commit'ler. ⌘S / Ctrl+S kart formunun her alanında kaydeder. Dosyalar'ın özellik satırlarındaki kod ortak `onSaveKey`'e taşındı (`web/src/files/save-key.ts`); `CardForm.tsx` ve `PropertyRows.tsx` onu kullanır. Agent ve skill formu da aynı `CardForm`'dan geçer. `docs/spec.md` güncellendi.

**Doğrulandı** (gerçek panel, geçici proje, gerçek tarayıcı; kutudan çıkmadan):
- Kart formu: metin, sayı, liste, tarih ve seçim alanında ⌘S, sayıda Ctrl+S de: değer dosyada, tuşun tarayıcıdaki varsayılan işi engelleniyor, odak alanda kalıyor. Art arda iki kayıt çalışıyor. Sayı kutusunda `abc` atılmıyor, dosyaya yazılıyor (önceki kural).
- Dosyalar'ın özellik satırları: sayı, liste, metin eskisi gibi kaydediyor.
- Typecheck temiz, `test/save-key.test.ts` eklendi. Tam test koşusunda yalnız `cards-api.test.ts` dosya izleme testi kaldı (sandbox, EMFILE). İlk koşuda bir test daha kaldı, adına bakılmadı; ikinci koşuda geçti.

**Denenmedi:** agent / skill formu; alan ile Editör modundaki gövdeyi birlikte değiştirip kaydetme; Firefox ve Safari.

**Kapsam dışı:** yeni kart formunun alanlarında ⌘S hâlâ dinlenmiyor (gövdesinde kartı oluşturur).

QA: geçti

Diff'teki (commit'lenmemiş) kod gerçek panelde, headless tarayıcıda, geçici projede denendi; kutudan çıkmadan ⌘S / Ctrl+S.

- Kart formu: metin (imleç yeri korundu), liste, sayı (boş, 15 hane), tarih, seçim, checkbox'tan basınca bekleyen gövde, 20.000 karakterlik başlık, art arda basma: değer dosyada, tarayıcı varsayılanı engellendi.
- Alan + Editör modundaki gövde birlikte: ikisi de dosyada.
- Offline: "Failed to fetch" görünüyor, yazılan kaybolmuyor; bağlantı gelince ⌘S kaydediyor.
- Agent formu: metin alanında ⌘S kaydediyor.
- Dosyalar özellik satırları: liste, "kaldır" düğmesi odaktayken ve "özellik ekle" kutusundayken ⌘S: bozulma yok.
- Typecheck temiz; vitest 924/925, kalan `cards-api.test.ts` dosya izleme testi (sandbox, EMFILE).
- Otomatik test `test/save-key.test.ts` yalnız `onSaveKey`'i kapsıyor; `CardForm`'daki "en güncel editör ile kaydet" bağlantısı testsiz (projede DOM test ortamı yok).
- Denenmedi: skill formu (aynı `CardForm`), kayıt çakışması (409; kayıt yolu değişmedi), Firefox ve Safari.
- Kapsam dışı: yeni kart formu → [[JOB-125]].

- panel: review → done · work.merge · 2026-12-25 21:18
